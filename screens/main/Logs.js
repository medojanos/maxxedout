// React
import { View, Text, ScrollView, Pressable, StyleSheet} from "react-native";
import { useState, useEffect, useContext } from "react";
import { Calendar } from "react-native-calendars";

// Misc
import { Context } from "../../misc/Provider";
import AlertBox from "../../components/AlertBox";
import useApiFetch from "../../misc/ApiFetch";
import useTabBarClearance from "../../misc/useTabBarClearance";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"
import LogModal from "../../components/modals/LogModal";

const styles = StyleSheet.create({
    calendar: {
        backgroundColor: Var.darkGray,
        borderRadius: Var.borderRadius,
        padding: Var.spacing.md,
        marginBottom: Var.spacing.lg,
        overflow: "hidden"
    },
    calendarArrow: {
        backgroundColor: Var.black,
        borderRadius: Var.borderRadius,
        padding: Var.spacing.sm
    }
});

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
    const tabBarClearance = useTabBarClearance();

    useEffect(() => {
        setLatest();
        setLatestStatus();
        setLoadingLatest(true);
        apiFetch("/workouts/?limit=5")
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setLatest(data.data);
            setLatestStatus();
        })
        .catch(error => { setLatest(); setLatestStatus(error.message); })
        .finally(() => setLoadingLatest(false));

        const date = new Date();
        fetchMarkedDates({year: date.getFullYear(), month: date.getMonth() + 1});
    }, [refresh]);

    function fetchMarkedDates(date) {
        setLoadingCalendar(true);
        setMarkedDates({});
        apiFetch("/workouts?month=" + date.year + "-" + String(date.month).padStart(2, '0'))
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            const marks = {};
            data.data.forEach(workout => {
                marks[workout.ended_at.slice(0, 10)] = {marked: true, dotColor: Var.red};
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
            if (!res.ok) throw new Error(data.error);
            setWorkouts(data.data);
        })
        .catch(error => setLogStatus(error.message))
        .finally(() => setLoadingWorkouts(false));
        setLogModal(true);
    }

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, tabBarClearance]}>
            <View>
                <Text style={MainStyle.screenTitle}>Training log.</Text>
                <Text style={[MainStyle.lightText, MainStyle.sectionDescription]}>Keep track of your previous workouts</Text>
            </View>
            <Calendar
                style={styles.calendar}
                enableSwipeMonths
                firstDay={1}
                displayLoadingIndicator={loadingCalendar}
                onDayPress={day => fetchWorkouts("/workouts?date=", day.dateString)}
                theme={{
                    todayTextColor : Var.red,
                    monthTextColor: Var.white,
                    arrowColor: Var.white,
                    arrowStyle: styles.calendarArrow,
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
                message={latestStatus}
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
