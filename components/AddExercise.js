// React
import { View, Text, Pressable, TextInput, StyleSheet } from "react-native";
import DropDownPicker from 'react-native-dropdown-picker';
import { useState, useEffect } from "react";
import * as Var from "../style/Variables";

// Misc
import ModalOverlay, { ModalContent } from "./ModalOverlay";
import AlertBox from "./AlertBox";
import useApiFetch from "../misc/ApiFetch";
import AddExerciseModal from "./modals/AddExerciseModal";

// Style
import MainStyle from "../style/MainStyle"

const styles = StyleSheet.create({
    exerciseListItem: {
        backgroundColor: Var.surface,
        paddingHorizontal: Var.spacing.md,
        paddingVertical: Var.spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Var.border
    },
    exerciseListItemText: {
        fontSize: 15,
        color: Var.white
    }
});

export default function AddExercise({visible, addExercise, ownIndex, Close}) {
    const [exercises, setExercises] = useState([]);
    const [musclegroups, setMuscleGroups] = useState([]);
    const [selectedExercise, setSelectedExercise] = useState(null);

    const [offline, setOffline] = useState(false);
    const [loading, setLoading] = useState(true);

    const [searchText, setSearchText] = useState("");
    const [type, setType] = useState("");
    const [musclegroup, setMuscleGroup] = useState("");
    const [mgPicker, setMgPicker] = useState(false);
    const [typePicker, setTypePicker] = useState(false);

    const apiFetch = useApiFetch();

    function closeExerciseConfirmation() {
        setSelectedExercise(null);
    }

    function closeSearch() {
        closeExerciseConfirmation();
        Close();
    }

    useEffect(() => {
        setLoading(true);
        setOffline(false);
        setExercises([]);
        setMuscleGroups([]);
        Promise.all([
            apiFetch("/exercises"),
            apiFetch("/muscle_groups")
        ])
        .then(([exerciseData, muscleGroupData]) => {
            setExercises(exerciseData.data);
            setMuscleGroups(muscleGroupData.data);
        })
        .catch(() => setOffline(true))
        .finally(() => setLoading(false));
    },[])

    const filteredExercises = exercises
        .filter(ex => ex?.name?.toLowerCase().includes(searchText.toLowerCase()))
        .filter(ex => !type || ex.type === type)
        .filter(ex => !musclegroup || 
            Object.values(ex.muscle_groups || {})
            .flat()
            .includes(musclegroup));

    return (
        <ModalOverlay visible={visible} onClose={closeSearch}>
            <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Search for exercises</Text>
            <TextInput 
                style={MainStyle.input}
                placeholder="Enter exercise name..."
                value={searchText}
                onChangeText={setSearchText}>
            </TextInput>
            <AlertBox message="Could not load exercises" visible={offline}></AlertBox>
            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone, {zIndex: 1}]}>
                <DropDownPicker
                    listMode="SCROLLVIEW"
                    scrollViewProps={{nestedScrollEnabled: true}}
                    maxHeight={200}
                    open={typePicker}
                    setOpen={setTypePicker}
                    value={type}
                    containerStyle={{width: "45%"}}
                    style={MainStyle.dropdown}
                    textStyle={MainStyle.dropdownText}
                    arrowIconStyle={MainStyle.dropdownArrow}
                    dropDownContainerStyle={MainStyle.dropdownContainer}
                    items={[
                        {label: "Type", value: ""}, 
                        {label: "Compound", value: "Compound"},
                        {label: "Isolation", value: "Isolation"}
                    ]}
                    setValue={setType}>
                </DropDownPicker>
                <DropDownPicker
                    listMode="SCROLLVIEW"
                    scrollViewProps={{nestedScrollEnabled: true}}
                    maxHeight={200}
                    open={mgPicker}
                    setOpen={setMgPicker}
                    containerStyle={{width: "45%"}}
                    style={MainStyle.dropdown}
                    value={musclegroup}
                    textStyle={MainStyle.dropdownText}
                    arrowIconStyle={MainStyle.dropdownArrow}
                    dropDownContainerStyle={MainStyle.dropdownContainer}
                    items={[
                        {label: "Muscle group", value: ""}, 
                        ...musclegroups.map(mg => (
                            {label: mg.name, value: mg.name}
                        ))
                    ]}
                    setValue={setMuscleGroup}>
                </DropDownPicker>
            </View>
            <ModalContent 
                style={{maxHeight: 240}}>
                {loading ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
                {!loading && filteredExercises.map((exercise) => (
                    <Pressable
                        key={exercise.id}
                        style={styles.exerciseListItem}
                        onPress={() => setSelectedExercise(exercise)}>
                        <Text style={styles.exerciseListItemText}>{exercise.name}</Text>
                    </Pressable>                                  
                ))}
            </ModalContent>
            <AddExerciseModal
                visible={!!selectedExercise}
                exercise={selectedExercise}
                addExercise={addExercise}
                Close={closeExerciseConfirmation}
                onConfirm={closeSearch}>
            </AddExerciseModal>
            <Pressable 
                onPress={() => {
                    addExercise("own" + (ownIndex + 1), "Own exercise " + (ownIndex + 1));
                }}
                style={MainStyle.secondaryButton}>
                <Text style={MainStyle.buttonText}>Add own exercise</Text>
            </Pressable>
            <Pressable
                style={MainStyle.button}
                onPress={closeSearch}>
                <Text style={MainStyle.buttonText}>Close</Text>
            </Pressable>
        </ModalOverlay>
    )
}
