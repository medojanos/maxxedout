// React
import { View, Text, ScrollView } from "react-native";
import { useContext, useEffect, useState } from "react";

// Misc
import { Context } from "../../misc/Provider";
import AlertBox from "../../components/AlertBox";
import useApiFetch from "../../misc/ApiFetch";
import useTabBarClearance from "../../misc/useTabBarClearance";

// Style
import MainStyle from "../../style/MainStyle"
import displayTime from "../../misc/DisplayTime";

function MostImpressive(squat, bench, deadlift) {

    if(squat === 0 && bench === 0 && deadlift === 0) return "None";

    const ideal = {
        squat: 1.35,
        bench: 1,
        deadlift: 1.65
    }

    const ratio = {
        squat: squat / ideal.squat,
        bench: bench / ideal.bench,
        deadlift: deadlift / ideal.deadlift
    }
    
    const maxDiff = Math.max(ratio.squat, ratio.bench, ratio.deadlift);
    let lifts = [];

    if(maxDiff === ratio.squat && maxDiff === ratio.bench && maxDiff === ratio.deadlift) return "All lifts are equal";
    if(maxDiff === ratio.squat) lifts.push("Squat");
    if(maxDiff === ratio.bench) lifts.push("Bench");
    if(maxDiff === ratio.deadlift) lifts.push("Deadlift");

    return lifts.join(" & ");
}

export default function Statistics() {
    const tabBarClearance = useTabBarClearance();
    const [statistics, setStatistics] = useState();
    const [offline, setOffline] = useState(false);
    const [loadingStatistics, setLoadingStatistics] = useState(true);

    const [exercises, setExercises] = useState([]);
    const [loadingExercises, setLoadingExercises] = useState(true);

    const apiFetch = useApiFetch();

    const { refresh } = useContext(Context);

    useEffect(() => {
        setLoadingStatistics(true);
        setStatistics();
        setOffline(false);
        apiFetch("/statistics")
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => setStatistics(data.data))
        .catch(() => setOffline(true)).finally(() => setLoadingStatistics(false));
    }, [refresh]);

    useEffect(() => {
        setLoadingExercises(true);
        setExercises([]);
        apiFetch("/statistics/getExercises")
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => setExercises(data.data))
        .catch(() => setOffline(true)).finally(() => setLoadingExercises(false));
    }, [refresh]);

    
    const oneRepMaxes = [1, 2, 3].map(id => {
        const exercise = exercises?.find(item => item.id === id);
        return {
            onerm: Math.round(exercise?.one_rep_max || 0),
            weight: exercise?.weight || 0,
            reps: exercise?.reps || 0
        };
    });
    

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, tabBarClearance]}>
            {loadingStatistics ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
            {!loadingStatistics && statistics ?
            <View>
                <Text style={MainStyle.screenTitle}>Statistics</Text>
                <Text style={[MainStyle.lightText, MainStyle.sectionDescription]}>Your training progress at a glance</Text>
                <Text style={MainStyle.containerTitle}>Consistency</Text>
                <View style={MainStyle.container}>
                    <Text style={MainStyle.lightText}>WEEKLY WORKOUT STREAK</Text>
                    <Text style={MainStyle.containerTitle}>{statistics.workoutStreak} weeks</Text>
                </View>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone, {alignItems: "stretch"}]}>
                    <View style={[MainStyle.container, {width: "48%"}]}>
                        <Text style={MainStyle.lightText}>WORKOUTS</Text>
                        <Text style={MainStyle.strongText}>{statistics.totalWorkouts} completed</Text>
                    </View>
                    <View style={[MainStyle.container, {width: "48%"}]}>
                        <Text style={MainStyle.lightText}>TIME WORKING OUT</Text>
                        <Text style={MainStyle.strongText}>{Math.round(statistics.totalDuration / 60)} hours</Text>
                    </View>
                </View>
                <View style={[MainStyle.container, MainStyle.sectionContainer]}>
                    <Text style={MainStyle.lightText}>AVERAGE SESSION</Text>
                    <Text style={MainStyle.strongText}>{statistics.avgDuration} minutes</Text>
                </View>
                <Text style={MainStyle.containerTitle}>Strength & volume</Text>
                {loadingExercises ? <Text style={MainStyle.lightText}>Loading...</Text> : oneRepMaxes.some(max => max.onerm > 0) ?
                    <View>
                        <View style={MainStyle.container}>
                            <Text style={[MainStyle.strongText, MainStyle.spacingAfterSmall]}>Personal records</Text>
                            {["Squat", "Bench", "Deadlift"].map((lift, index) => (
                                <View key={lift} style={MainStyle.inlineContainer}>
                                    <Text style={MainStyle.lightText}>{lift}</Text>
                                    <Text style={MainStyle.strongText}>
                                        {oneRepMaxes[index].onerm > 0
                                            ? `${oneRepMaxes[index].weight} kg x ${oneRepMaxes[index].reps}`
                                            : "No record"}
                                    </Text>
                                </View>
                            ))}
                            <Text style={[MainStyle.lightText, {textAlign: "center"}]}>
                                Best lift: <Text style={MainStyle.strongText}>{MostImpressive(...oneRepMaxes.map(max => max.onerm))}</Text>
                            </Text>
                        </View>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                            {["Squat", "Bench", "Deadlift"].map((lift, index) => (
                                <View key={lift} style={[MainStyle.container, {width: "31%", alignItems: "center"}]}>
                                    <Text style={MainStyle.lightText}>{lift}</Text>
                                    <Text style={MainStyle.strongText}>
                                        {oneRepMaxes[index].onerm > 0 ? `${oneRepMaxes[index].onerm} kg` : "-"}
                                    </Text>
                                    <Text style={MainStyle.lightText}>1RM</Text>
                                </View>
                            ))}
                        </View>
                        <View style={[MainStyle.container, {alignItems: "center"}]}>
                            <Text style={MainStyle.lightText}>COMBINED 1RM</Text>
                            <Text style={MainStyle.containerTitle}>
                                {Math.round(oneRepMaxes[0].onerm + oneRepMaxes[1].onerm + oneRepMaxes[2].onerm)} kg
                            </Text>
                        </View>
                    </View>
                    :
                    <View style={MainStyle.container}>
                        <Text style={MainStyle.strongText}>No personal records yet</Text>
                        <Text style={MainStyle.lightText}>Log a lift to start tracking your strength.</Text>
                    </View>
                }
                
                <View style={MainStyle.container}>
                    <Text style={MainStyle.lightText}>TOTAL VOLUME LIFTED</Text>
                    <Text style={MainStyle.strongText}>{statistics.totalWeight} kg</Text>
                </View>
            </View> 
            : !loadingStatistics ?
            <AlertBox message="Could not load your statistics" visible={offline}></AlertBox>
            : null
            }
        </ScrollView>
    );
}