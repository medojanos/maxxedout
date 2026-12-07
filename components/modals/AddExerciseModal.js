// React
import { View, Text, Pressable } from "react-native";
import { useEffect, useState } from "react";

// Misc
import ModalOverlay, { ModalContent } from "../ModalOverlay";
import AlertBox from "../AlertBox";
import useApiFetch from "../../misc/ApiFetch";

// Style
import * as Var from "../../style/Variables";
import MainStyle from "../../style/MainStyle";

export default function AddExerciseModal({visible, exercise, addExercise, Close, onConfirm}) {
    const [exerciseInfos, setExerciseInfos] = useState(null);
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);

    const apiFetch = useApiFetch();

    useEffect(() => {
        if (!visible || !exercise) {
            setExerciseInfos(null);
            setError(false);
            setLoading(false);
            return;
        }

        let active = true;
        setExerciseInfos(null);
        setError(false);
        setLoading(true);

        apiFetch("/exercises/" + exercise.id)
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            if (active) {
                setExerciseInfos(data.data);
                setLoading(false);
            }
        })
        .catch(() => {
            if (active) {
                setError(true);
                setLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, [visible, exercise?.id]);

    const hasSecondaryMuscleGroups = exerciseInfos?.muscle_groups?.Secondary?.length > 0;

    function confirmAddExercise() {
        const details = exerciseInfos || exercise;
        addExercise(exercise.id, exercise.name, details.type, details.muscle_groups);
        onConfirm ? onConfirm() : Close();
    }

    return (
        <ModalOverlay visible={visible} onClose={Close}>
            <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>
                Add {exercise?.name}?
            </Text>
            <ModalContent>
                {loading ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
                <AlertBox
                    message="Could not load exercise details"
                    visible={error}
                />
                {exerciseInfos ? (
                    <View>
                        <Text style={[MainStyle.lightText, {marginBottom: Var.spacing.md}]}>
                            Type: {exerciseInfos.type}
                        </Text>
                        {exerciseInfos.muscle_groups?.Primary?.length ||
                        exerciseInfos.muscle_groups?.Secondary?.length ? (
                            <View style={MainStyle.spacingVerticalSmall}>
                                <View style={MainStyle.inlineContainer}>
                                    <Text style={[MainStyle.containerTitle, { flex: 1, textAlign: "center" }]}>
                                        Primary
                                    </Text>
                                    {hasSecondaryMuscleGroups && (
                                        <Text style={[MainStyle.containerTitle, { flex: 1, textAlign: "center" }]}>
                                            Secondary
                                        </Text>
                                    )}
                                </View>
                                <View style={[MainStyle.inlineContainer, { alignItems: "flex-start" }]}>
                                    <View style={[MainStyle.container, {padding: Var.spacing.md, width: hasSecondaryMuscleGroups ? "48%" : "100%"}]}>
                                        {(exerciseInfos.muscle_groups.Primary || []).map(group => (
                                            <Text style={MainStyle.lightText} key={group}>
                                                {group}
                                            </Text>
                                        ))}
                                    </View>
                                    {hasSecondaryMuscleGroups && (
                                        <View style={[MainStyle.container,{ padding: Var.spacing.md, width: "48%" }]}>
                                            {exerciseInfos.muscle_groups.Secondary.map(group => (
                                                <Text style={MainStyle.lightText} key={group}>
                                                    {group}
                                                </Text>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            </View>
                        ) : null}
                    </View>
                ) : null}
            </ModalContent>
            <Pressable style={MainStyle.button} onPress={confirmAddExercise}>
                <Text style={MainStyle.buttonText}>Add exercise</Text>
            </Pressable>
            <Pressable
                style={MainStyle.secondaryButton}
                onPress={Close}>
                <Text style={MainStyle.buttonText}>Cancel</Text>
            </Pressable>
        </ModalOverlay>
    );
}
