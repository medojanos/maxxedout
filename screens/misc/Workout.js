// React
import { View, ScrollView, Text, Pressable, TextInput } from "react-native";
import { useContext, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";

// Misc
import { Context } from "../../misc/Provider";
import Loader from "../../components/Loader";
import ExerciseInfoModal from "../../components/modals/ExerciseInfoModal";
import SaveModal from "../../components/modals/SaveModal";
import CancelModal from "../../components/modals/CancelModal";
import ReArrange from "../../components/ReArrange";
import AddExercise from "../../components/AddExercise";
import useApiFetch from "../../misc/ApiFetch";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"
import KeyboardView from "../../components/KeyboardView";
import ModalOverlay from "../../components/ModalOverlay";
import AlertBox from "../../components/AlertBox";

export default function Workout() {
    const insets = useSafeAreaInsets();
    const { workout, setWorkout } = useContext(Context);

    const apiFetch = useApiFetch();

    const [cancelModal, setCancelModal] = useState(false);
    const [searchModal, setSearchModal] = useState(false);
    const [doneModal, setDoneModal] = useState(false);
    const [recentModal, setRecentModal] = useState(false);
    const [status, setStatus] = useState();
    const [loadingRecent, setLoadingRecent] = useState(false);

    if (!workout) return <Loader />

    function addExercise(id, name) {
        if (workout.plan.some(ex => ex.name === name)) return setStatus("Duplicate exercise name");
        setWorkout(prev => ({
            ...prev,
            ownIndex: typeof id == "string" ? prev.ownIndex + 1 : prev.ownIndex,
            plan: [
                ...prev.plan,
                {
                    id: id,
                    name: name,
                    sets: [{ weight: "", rep: "" }]
                }
            ]
        }));
        setSearchModal(false);
    }

    function updateExercise(exerciseIndex, setIndex, prop, value) {
        setWorkout(prev => ({
            ...prev,
            plan: Array.from(prev.plan, (ex, exi) => {
                if (exerciseIndex == exi) {
                    return {
                        ...ex, sets: Array.from(ex.sets, (set, seti) => {
                            if (setIndex == seti) {
                                switch (prop) {
                                    case "weight":
                                        return { ...set, weight: value }
                                    case "rep":
                                        return { ...set, rep: value }
                                }
                            }
                            else return set
                        })
                    }
                } else return ex
            })
        }))
    }

    function updateExerciseName(exerciseIndex, text) {
        if (workout.plan.some((exercise, index) => index !== exerciseIndex && exercise.name === text)) {
            setStatus("Duplicate exercise name");
            return;
        }
        setWorkout(prev => ({
            ...prev,
            plan: prev.plan.map((ex, exi) => {
                if (exerciseIndex == exi) return { ...ex, name: text }
                return ex;
            })
        }))
    }

    function deleteExercise(exerciseIndex) {
        setWorkout(prev => ({ ...prev, plan: prev.plan.filter((_, index) => exerciseIndex != index) }))
    }

    function addSet(exerciseIndex) {
        setWorkout(prev => ({
            ...prev,
            plan: prev.plan.map((ex, exi) => {
                if (exerciseIndex == exi) return {
                    ...ex,
                    sets: [...ex.sets, { weight: "", rep: "" }]
                }
                else return ex;
            })
        }))
    }

    function deleteSet(exerciseIndex, setIndex) {
        setWorkout(prev => ({
            ...prev,
            plan: prev.plan.map((ex, exi) => {
                if (exerciseIndex == exi) return {
                    ...ex,
                    sets: ex.sets.filter((_, seti) => setIndex != seti)
                }
                else return ex;
            })
        }));
    }

    return (
        <KeyboardView>
            <ScrollView contentContainerStyle={[MainStyle.content, {paddingBottom: insets.bottom}]}>
                <AlertBox message={status} visible={!!status} />
                {workout.id ?
                    <Pressable
                        disabled={loadingRecent}
                        style={MainStyle.secondaryButton}
                        onPress={() => {
                            setLoadingRecent(true);
                            apiFetch("/workouts?name=" + encodeURIComponent(workout.name))
                                .then(async res => {
                                    const data = await res.json();
                                    if (!res.ok) throw new Error(data.error);

                                    const recentExercises = data.data;
                                    const matchedExercise = recentExercises?.find(recentWorkout =>
                                        workout.plan.some(exercise => exercise.name === recentWorkout.name)
                                    );

                                    if (!matchedExercise) {
                                        setRecentModal(true);
                                        return;
                                    }

                                    setWorkout(prev => ({
                                        ...prev,
                                        plan: prev.plan.map(ex => {
                                            const recentEx = recentExercises.find(r => r.name === ex.name);
                                            return recentEx ? {
                                                ...ex,
                                                sets: Array.from(recentEx.sets, set => ({
                                                    weight: set.weight == 0 ? "" : set.weight.toString(),
                                                    rep: set.rep == 0 ? "" : set.rep.toString()
                                                }))
                                            } : ex;
                                        })
                                    }));
                                })
                                .catch(error => setStatus(error.message))
                                .finally(() => setLoadingRecent(false));
                        }}>
                        <Text style={MainStyle.buttonText}>{loadingRecent ? "Loading..." : "Import recent"}</Text>
                    </Pressable>
                    :
                    <TextInput
                        style={MainStyle.input}
                        value={workout.name}
                        onChangeText={text => {
                            setWorkout({ ...workout, name: text });
                            setStatus();
                        }}>
                    </TextInput>
                }

                <ModalOverlay visible={recentModal}>
                    <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>No recent workout</Text>
                    <Pressable style={MainStyle.button} onPress={() => setRecentModal(false)}>
                        <Text style={MainStyle.buttonText}>Close</Text>
                    </Pressable>
                </ModalOverlay>

                {workout.plan?.map((exercise, exerciseIndex) => (
                    <View key={exerciseIndex} style={MainStyle.container}>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                            <ReArrange
                                index={exerciseIndex}
                                list={workout.plan}
                                onMove={newList => setWorkout(prev => ({ ...prev, plan: newList }))}>
                            </ReArrange>
                            {
                                typeof exercise.id == "string" || exercise.id === null ?
                                    <TextInput
                                        style={[MainStyle.input, { flexGrow: 1, maxWidth: "80%" }]}
                                        value={exercise.name || ""}
                                        onChangeText={text => updateExerciseName(exerciseIndex, text)}>
                                    </TextInput>
                                    :
                                    <ExerciseInfoModal
                                        id={exercise.id}
                                        name={exercise.name}
                                        maxWidth={"80%"}
                                    />
                            }
                            <View>
                                <Pressable onPress={() => deleteExercise(exerciseIndex)}>
                                    <Ionicons name="trash" color={Var.red} size={Var.iconSizes.sm}></Ionicons>
                                </Pressable>
                            </View>
                        </View>
                        {
                            exercise.sets?.map((_, setIndex) => (
                                <View key={setIndex} style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                                    <Text style={MainStyle.lightText}>{setIndex + 1 + "."}</Text>
                                    <TextInput
                                        value={workout.plan[exerciseIndex].sets[setIndex].weight.toString()}
                                        keyboardType="numeric"
                                        style={[MainStyle.input, MainStyle.setInput]}
                                        placeholder="kg"
                                        onChangeText={text => {
                                            if (text == "" || /^\d+([.,]\d*)?$/.test(text)) updateExercise(exerciseIndex, setIndex, "weight", text)
                                        }}
                                    />
                                    <Text style={MainStyle.lightText}>x</Text>
                                    <TextInput
                                        value={workout.plan[exerciseIndex].sets[setIndex].rep.toString()}
                                        keyboardType="numeric"
                                        style={[MainStyle.input, MainStyle.setInput]}
                                        placeholder="rep"
                                        onChangeText={text => {
                                            if (text == "" || /^\d*$/.test(text)) updateExercise(exerciseIndex, setIndex, "rep", text)
                                        }}
                                    />
                                    <Pressable onPress={() => deleteSet(exerciseIndex, setIndex)}>
                                        <Ionicons name="close" color={Var.gray} size={Var.iconSizes.lg}></Ionicons>
                                    </Pressable>
                                </View>
                            ))
                        }
                        <Pressable onPress={() => addSet(exerciseIndex)}>
                            <Ionicons name="add-circle-outline" color={Var.red} size={Var.iconSizes.md} style={MainStyle.autoMargin}></Ionicons>
                        </Pressable>
                    </View>
                ))}

                <AddExercise
                    visible={searchModal}
                    addExercise={addExercise}
                    ownIndex={workout.ownIndex}
                    Close={() => setSearchModal(false)}
                />
                <Pressable style={MainStyle.button} onPress={() => setSearchModal(true)}>
                    <Text style={MainStyle.buttonText}>Add exercise</Text>
                </Pressable>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Pressable style={[MainStyle.button, MainStyle.buttonBlock]} onPress={() => setDoneModal(true)}>
                        <Text style={MainStyle.buttonText}>Done</Text>
                    </Pressable>
                    <Pressable style={[MainStyle.secondaryButton, MainStyle.buttonBlock]} onPress={() => setCancelModal(true)}>
                        <Text style={MainStyle.buttonText}>Cancel</Text>
                    </Pressable>
                </View>

                <SaveModal
                    saveModal={doneModal}
                    setSaveModal={setDoneModal}
                    setWorkout={setWorkout}
                    body={{
                        name: workout.name,
                        plan: workout.plan,
                        started_at: workout.started_at,
                        ended_at: dayjs().format("YYYY-MM-DD HH:mm:ss")
                    }}
                    setStatus={setStatus} />
                <CancelModal
                    cancelModal={cancelModal}
                    setCancelModal={setCancelModal}
                    setWorkout={setWorkout} />
            </ScrollView>
        </KeyboardView>
    );
}
