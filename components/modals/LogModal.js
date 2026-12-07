// React
import { View, Text, Pressable, ScrollView} from "react-native";
import { useContext, useState } from "react";
import { Ionicons } from "@expo/vector-icons";

// Misc
import { Context } from "../../misc/Provider";
import displayTime from "../../misc/DisplayTime";
import ModalOverlay from "../ModalOverlay";
import useApiFetch from "../../misc/ApiFetch";
import AlertBox from "../AlertBox";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"


export default function LogModal({visible, Close, workouts, status, loading}) {
    const [deleteModal, setDeleteModal] = useState(false);
    const [workoutToDelete, setWorkoutToDelete] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [loadingDelete, setLoadingDelete] = useState(false);
    const { Refresh } = useContext(Context);
    const apiFetch = useApiFetch();

    return (
        <ModalOverlay visible={visible} onClose={Close}>
            <ScrollView>
                {loading ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
                {!loading && !status && workouts?.length ? workouts.map(workout => (
                    <View key={workout.id} style={MainStyle.spacingAfterSmall}>
                        <View style={MainStyle.inlineContainer}>
                            <Text style={MainStyle.containerTitle}>{workout.name}</Text>
                            <Pressable
                                onPress={() => {
                                    setWorkoutToDelete(workout.id);
                                    setDeleteError("");
                                    setDeleteModal(true);
                                }}>
                                <Ionicons name="trash" size={Var.iconSizes.sm} color={Var.red}/>
                            </Pressable>
                        </View>
                        <Text style={MainStyle.lightText}>{workout.ended_at} - {displayTime(workout.duration, "h m s")}</Text>
                        {workout.exercises.map((exercise, exerciseIndex) => (
                            <View key={exerciseIndex} style={MainStyle.container}>
                                <Text style={MainStyle.containerTitle}>{exercise.name}</Text>
                                {exercise.sets.map((_, setIndex) => (
                                    exercise.sets[setIndex].weight != 0 || exercise.sets[setIndex].rep != 0 ?
                                    <View key={setIndex} style={MainStyle.inlineContainer}>
                                        {exercise.sets[setIndex].weight != 0 ? <Text style={MainStyle.lightText}>Kg: {exercise.sets[setIndex].weight} </Text> : null}
                                        {exercise.sets[setIndex].rep != 0 ? <Text style={MainStyle.lightText}>Rep: {exercise.sets[setIndex].rep} </Text> : null}
                                    </View>
                                    : null
                                ))}
                                {exercise.sets.filter((set) => (set.weight === 0 && set.rep === 0)).length != 0 ? <Text style={MainStyle.lightText}>You did {exercise.sets.filter((set) => (set.weight === 0 && set.rep === 0)).length} sets</Text> : null}
                            </View>
                        ))}
                    </View> 
                )) : null}
                {!loading && !status && Array.isArray(workouts) && workouts.length === 0 ? <Text style={MainStyle.lightText}>No workout details found.</Text> : null}
            </ScrollView>
            <AlertBox message={status} visible={!!status} />
            <ModalOverlay visible={deleteModal} onClose={() => setDeleteModal(false)}>
                <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Are you sure you want to delete this log?</Text>
                <AlertBox message={deleteError} visible={!!deleteError} />
                <Pressable
                    style={MainStyle.secondaryButton}
                    onPress={() => setDeleteModal(false)}>
                    <Text style={MainStyle.buttonText}>Cancel</Text>
                </Pressable>
                <Pressable
                    style={MainStyle.button}
                    disabled={loadingDelete}
                    onPress={() => {
                        setLoadingDelete(true);
                        setDeleteError("");
                        apiFetch("/workouts/" + workoutToDelete, {
                            method: "DELETE"
                        })
                        .then(async res => {
                            if (!res.ok) {
                                const data = await res.json();
                                throw new Error(data.error);
                            }
                            Refresh();
                            setDeleteModal(false);
                            Close();
                        })
                        .catch(error => setDeleteError(error.message))
                        .finally(() => setLoadingDelete(false));
                    }}>
                    <Text style={MainStyle.buttonText}>{loadingDelete ? "Loading..." : "Yes"}</Text>
                </Pressable>
            </ModalOverlay>
            <Pressable
                style={MainStyle.button}
                onPress={() => Close()}>
                <Text style={MainStyle.buttonText}>Close</Text>
            </Pressable>
        </ModalOverlay>
    )
}
