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
    const [status, setStatus] = useState();
    const [markedDates, setMarkedDates] = useState({});
    const [offline, setOffline] = useState(false);

    const { workout, refresh } = useContext(Context);

    const apiFetch = useApiFetch();

    useEffect(() => {
        apiFetch("/workouts/?limit=5")
        .then(async res => {
            setStatus();
            const data = await res.json();
            if (res.ok) {
                setLatest(data.data);
            } else {
                setStatus(data.error);
            }
        })
        .catch(() => setOffline(true));

        const date = new Date();
        fetchMarkedDates({year: date.getFullYear(), month: date.getMonth() + 1});
    }, [refresh, workout]);

    function fetchMarkedDates(date) {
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
        .catch(() => setOffline(true))
    }

    function fetchWorkouts(url, param) {
        apiFetch(url + param)
        .then(async res => {
            const data = await res.json();
            setStatus();
            setWorkouts();
            res.ok ? setWorkouts(data.data) : setStatus(data.error);
        })
        .catch(() => {
            setStatus("Network error")
        });
        setLogModal(true);
    }

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, MainStyle.tabContent]}>
            <View>
                <Text style={MainStyle.screenTitle}>Training log.</Text>
                <Text style={[MainStyle.lightText, MainStyle.sectionDescription]}>Keep track of your previous workouts</Text>
            </View>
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
                status={status}
                Close={() => setLogModal(false)}
                workouts={workouts}>
            </LogModal>
            <Text style={MainStyle.containerTitle}>Latest session</Text>
            <AlertBox
                message={status || "Could not load workout logs"}
                visible={!!status || offline}
            />
            {latest ?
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
