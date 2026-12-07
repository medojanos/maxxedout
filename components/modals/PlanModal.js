// React
import { View, Text, Pressable, TextInput} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useContext } from "react";

// Misc
import AddExercise from "../AddExercise";
import { Context } from "../../misc/Provider";
import ExerciseInfoModal from "./ExerciseInfoModal";
import ReArrange from "../ReArrange";
import ModalOverlay, { ModalContent } from "../ModalOverlay";
import useApiFetch from "../../misc/ApiFetch";
import AlertBox from "../AlertBox";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"

export default function PlanModal({ Close, visible, id, name }) {
    const [plan, setPlan] = useState({ id: 0, name: "", ownIndex: 0, exercises: [] });
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [searchModal, setSearchModal] = useState(false);
    const [status, setStatus] = useState("");
    const [loadingPlan, setLoadingPlan] = useState(true);
    const [loadingDelete, setLoadingDelete] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);

    const apiFetch = useApiFetch();

    const { Refresh } = useContext(Context);

    useEffect(() => {
        if (!id) {
            setLoadingPlan(false);
            return;
        }

        let active = true;
        setLoadingPlan(true);
        setStatus("");
        apiFetch("/plans/" + id)
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            if (active) setPlan({ id: id, name: name, ownIndex: 0, exercises: Array.from(data.data, ex => ({id: ex.id, name: ex.name, sets: ex.sets == 0 ? "" : ex.sets.toString()})) });
        })
        .catch(() => { if (active) setStatus("Network error"); })
        .finally(() => { if (active) setLoadingPlan(false); });

        return () => {
            active = false;
        };
    }, [id, name]);

    function addExercise(id, name) {
        if (plan.exercises.some(ex => ex.name == name)) return setStatus("Exercise already added");
        setPlan(prev => ({
                ...prev,
                ownIndex: prev.ownIndex + 1,
                exercises: [
                    ...prev.exercises, 
                    {
                        id: id,
                        name: name,
                        sets: ""
                    }
                ]
            }));
        setSearchModal(false);
    }

    function updateExercise(index, text, prop) {
        if (prop === "name" && plan.exercises.some((exercise, i) => i !== index && exercise.name === text)) {
            setStatus("Cannot have duplicate exercise names");
            return;
        }

        setPlan(prev => ({
            ...prev,
            exercises : prev.exercises.map((exercise, i) => {
                if (index == i) {
                    switch (prop) {
                        case "name":
                            return {...exercise, name : text}
                        case "sets":
                            return {...exercise, sets : text}
                    }
                }
                return exercise;
            })
        }))
    }

    function deleteExercise(index) {
        setPlan(prev => ({...prev, exercises : prev.exercises.filter((_, i) => index != i)}))
    }

    return (
        <ModalOverlay visible={visible} onClose={Close}>
            <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Edit plan</Text>
            <AlertBox message={status} visible={!!status} />
            <TextInput 
                style={MainStyle.input} 
                value={plan.name} 
                onChangeText={text => setPlan(prev => ({...prev, name: text}))}>
            </TextInput>
            <Pressable 
                style={MainStyle.button} 
                disabled={loadingPlan}
                onPress={() => setSearchModal(true)}>
                    <Text style={MainStyle.buttonText}>Add exercise</Text>
            </Pressable>
            <ModalContent>
                {loadingPlan ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
                {!loadingPlan && plan?.exercises.map((exercise, index) => (
                    <View key={index} style={MainStyle.container}>
                        <View key={index} style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                            <ReArrange
                                index={index}
                                list={plan.exercises}
                                onMove={newList => setPlan(prev => ({...prev, exercises : newList}))}>
                            </ReArrange>
                            {typeof exercise.id == "string" || !exercise.id ? 
                            <TextInput
                                style={[MainStyle.input, {flexGrow: 1, maxWidth: "50%"}]}
                                value={exercise.name}
                                onChangeText={text => updateExercise(index, text, "name")}>
                            </TextInput>
                            :  
                            <ExerciseInfoModal
                                id={exercise.id}
                                name={exercise.name}
                                maxWidth={"50%"}
                            />
                            }
                            <Text style={MainStyle.lightText}>x</Text>
                            <TextInput
                                keyboardType="numeric"
                                style={[MainStyle.input, MainStyle.setInput]}
                                value={plan.exercises[index].sets.toString()}
                                placeholder="set"
                                onChangeText={text => {
                                    if (!/^\d*$/.test(text)) return;
                                    updateExercise(index, text, "sets");
                                }}>
                            </TextInput>
                            <Pressable onPress={() => deleteExercise(index)}>
                                <Ionicons name="trash" color={Var.red} size={Var.iconSizes.sm}></Ionicons>
                            </Pressable>
                        </View>
                    </View>
            ))}
            </ModalContent>
            <AddExercise
                visible={searchModal}
                addExercise={addExercise}
                ownIndex={plan.ownIndex}
                Close={() => setSearchModal(false)}>
            </AddExercise>
            <Pressable style={[MainStyle.secondaryButton, {borderColor: Var.red}]} disabled={loadingPlan} onPress={() => {setDeleteModal(true)}}><Text style={MainStyle.buttonText}>Delete plan</Text></Pressable>
            <ModalOverlay visible={deleteModal} onClose={() => setDeleteModal(false)}>
                <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>
                    Are you sure you want to delete
                    <Text style={{fontStyle: "italic"}}> {name}</Text> ?
                </Text>
                <ModalContent>
                    <AlertBox message={deleteError} visible={!!deleteError} />
                </ModalContent>
                <Pressable style={MainStyle.secondaryButton} onPress={() => setDeleteModal(false)}>
                    <Text style={MainStyle.buttonText}>No</Text>
                </Pressable>
                <Pressable style={MainStyle.button} disabled={loadingDelete} onPress={() => {
                    setLoadingDelete(true);
                    setDeleteError("");
                    apiFetch("/plans/" + id, { method: "DELETE"})
                    .then(res => {
                        if (res.ok) {
                            setDeleteModal(false);
                            Refresh();
                            Close();
                        } else setDeleteError("Could not delete plan");
                    })
                    .catch(() => setDeleteError("Network error"))
                    .finally(() => setLoadingDelete(false));
                }}>
                    <Text style={MainStyle.buttonText}>{loadingDelete ? "Loading..." : "Yes"}</Text>
                </Pressable>
            </ModalOverlay>
            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                <Pressable style={[MainStyle.button, MainStyle.buttonBlock]} disabled={loadingPlan || loadingSave} onPress={() => {
                    setLoadingSave(true);
                    setStatus("");
                    apiFetch("/plans/" + id, {
                        method: "PATCH",
                        body: JSON.stringify({
                            name: plan.name,
                            exercises: plan.exercises.map((exercise, index) => ({
                                id: exercise.id,
                                name: exercise.name,
                                sets: exercise.sets,
                                position: index
                            }))
                        })
                    })
                    .then(res => {
                        if (res.ok) {
                            Refresh();
                            Close();
                        } else res.json().then(data => setStatus(data.error))
                    })
                    .catch(() => setStatus("Network error"))
                    .finally(() => setLoadingSave(false));
                }}>
                    <Text style={MainStyle.buttonText}>{loadingSave ? "Loading..." : "Save"}</Text>
                </Pressable>
                <Pressable style={[MainStyle.secondaryButton, MainStyle.buttonBlock]} onPress={Close}>
                    <Text style={MainStyle.buttonText}>Close</Text>
                </Pressable>
            </View>
        </ModalOverlay>
    )
}