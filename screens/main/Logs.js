// React
import { View, Text, ScrollView, Pressable} from "react-native";
import { useState, useEffect, useContext } from "react";
import { Calendar } from "react-native-calendars";

// Misc
import { Context } from "../../misc/Provider";
import AlertBox from "../../components/AlertBox";
import useApiFetch from "../../misc/ApiFetch";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"
import LogModal from "../../components/modals/LogModal";

export default function Logs() {
    const [workouts, setWorkouts] = useState();
    const [latest, setLatest] = useState();
    const [logModal, setLogModal] = useState(false);
    const [latestStatus, setLatestStatus] = useState();
    const [logStatus, setLogStatus] = useState();
    const [markedDates, setMarkedDates] = useState({});
    const [loadingLatest, setLoadingLatest] = useState(true);
    const [loadingCalendar, setLoadingCalendar] = useState(true);
    const [loadingWorkouts, setLoadingWorkouts] = useState(false);

    const { workout, refresh } = useContext(Context);

    const apiFetch = useApiFetch();

    useEffect(() => {
        setLatest();
        setLatestStatus();
        setLoadingLatest(true);
        apiFetch("/workouts/?limit=5")
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not load workout logs");
            setLatest(data.data);
            setLatestStatus();
        })
        .catch(error => {
            setLatest();
            setLatestStatus(error.message || "Network error");
        })
        .finally(() => {
            setLoadingLatest(false);
        });

        const date = new Date();
        fetchMarkedDates({year: date.getFullYear(), month: date.getMonth() + 1});
    }, [refresh, workout]);

    function fetchMarkedDates(date) {
        setLoadingCalendar(true);
        apiFetch("/workouts?month=" + date.year + "-" + String(date.month).padStart(2, '0'))
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            const marks = {};
            data.data.forEach(workout => {
                marks[workout.ended_at] = {marked: true, dotColor: Var.red};
            })
            setMarkedDates(marks);
        })
        .catch(() => {})
        .finally(() => setLoadingCalendar(false));
    }

    function fetchWorkouts(url, param) {
        setLogStatus();
        setWorkouts();
        setLoadingWorkouts(true);
        apiFetch(url + param)
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not load workout details");
            setWorkouts(data.data);
        })
        .catch(error => {
            setLogStatus(error.message || "Network error");
        })
        .finally(() => {
            setLoadingWorkouts(false);
        });
        setLogModal(true);
    }

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, MainStyle.tabContent]}>
            <View>
                <Text style={MainStyle.screenTitle}>Training log.</Text>
                <Text style={[MainStyle.lightText, MainStyle.sectionDescription]}>Keep track of your previous workouts</Text>
            </View>
            {loadingCalendar ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
            <Calendar 
                style={MainStyle.calendar}
                enableSwipeMonths
                firstDay={1}
                onDayPress={day => fetchWorkouts("/workouts?date=", day.dateString)}
                theme={{
                    todayTextColor : Var.red,
                    monthTextColor: Var.white,
                    arrowColor: Var.white,
                    arrowStyle: MainStyle.calendarArrow,
                    calendarBackground : Var.darkGray,
                    textDayStyle: {color: Var.white},
                    textDisabledColor: Var.gray
                }}
                markedDates={markedDates}
                onMonthChange={fetchMarkedDates}>
            </Calendar>
            <LogModal
                visible={logModal}
                status={logStatus}
                loading={loadingWorkouts}
                Close={() => setLogModal(false)}
                workouts={workouts}>
            </LogModal>
            <Text style={MainStyle.containerTitle}>Latest session</Text>
            <AlertBox
                message={latestStatus || "Could not load workout logs"}
                visible={!!latestStatus}
            />
            {loadingLatest ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
            {!loadingLatest && latest ?
                latest.length > 0 ?
                latest.map((workout, index) => (
                    <View key={index} style={MainStyle.container}>
                        <Text style={MainStyle.lightText}>{workout.name} - {workout.ended_at}</Text>
                        <Pressable
                            style={MainStyle.secondaryButton}
                            onPress={() => fetchWorkouts("/workouts/", workout.id)}>
                            <Text style={MainStyle.buttonText}>View details</Text>
                        </Pressable>
                    </View>
                )) 
                : 
                <Text style={MainStyle.lightText}>Your logs will be displayed here!</Text>
                : null
            }
        </ScrollView>
    );
}
