// React
import { View, Text, Pressable} from "react-native";
import { useEffect, useState } from "react";

// Misc
import ModalOverlay, { ModalContent } from "../ModalOverlay";
import useApiFetch from "../../misc/ApiFetch";
import AlertBox from "../AlertBox";

// Style
import * as Var from "../../style/Variables";
import MainStyle from "../../style/MainStyle"

export default function ExerciseInfoModal({id, name, maxWidth}) {
    const [exerciseInfos, setExerciseInfos] = useState();
    const [visible, setVisible] = useState(false);
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(true);

    const apiFetch = useApiFetch();

    useEffect(() => {
        setLoading(true);
        apiFetch("/exercises/" + id)
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => setExerciseInfos(data.data))
        .catch(() => setError(true))
        .finally(() => setLoading(false));
    }, [id]);

    const hasSecondaryMuscleGroups = exerciseInfos?.muscle_groups?.Secondary?.length > 0;

    return (
        <>
            <Pressable 
                style={{flexGrow: 1, maxWidth: maxWidth || "100%"}}
                onPress={() => setVisible(true)}>
                <Text style={MainStyle.strongText}>{name}</Text>
            </Pressable>
            <ModalOverlay visible={visible} onClose={() => setVisible(false)}>
                <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>{exerciseInfos?.name}</Text>
                <ModalContent>
                    {loading ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
                    <AlertBox message="Could not load exercise details" visible={error} />
                    {exerciseInfos ? (
                        <View>
                            <Text style={[MainStyle.lightText, {marginBottom: Var.spacing.md}]}>
                                Type: {exerciseInfos.type}
                            </Text>
                            {exerciseInfos.muscle_groups?.Primary?.length > 0 ||
                            exerciseInfos.muscle_groups?.Secondary?.length > 0 ? (
                                <View style={MainStyle.spacingVerticalSmall}>
                                    <View style={MainStyle.inlineContainer}>
                                        <Text style={[MainStyle.containerTitle, {flex: 1, textAlign: "center"}]}>
                                            Primary
                                        </Text>
                                        {hasSecondaryMuscleGroups ? (
                                            <Text style={[MainStyle.containerTitle, {flex: 1, textAlign: "center"}]}>
                                                Secondary
                                            </Text>
                                        ) : null}
                                    </View>
                                    <View style={[MainStyle.inlineContainer, {alignItems: "flex-start"}]}>
                                        <View style={[MainStyle.container, {padding: Var.spacing.md, width: hasSecondaryMuscleGroups ? "48%" : "100%"}]}>
                                            {(exerciseInfos.muscle_groups.Primary || []).map(group => (
                                                <Text style={MainStyle.lightText} key={group}>{group}</Text>
                                            ))}
                                        </View>
                                        {hasSecondaryMuscleGroups ? (
                                            <View style={[MainStyle.container, {padding: Var.spacing.md, width: "48%"}]}>
                                                {exerciseInfos.muscle_groups.Secondary.map(group => (
                                                    <Text style={MainStyle.lightText} key={group}>{group}</Text>
                                                ))}
                                            </View>
                                        ) : null}
                                    </View>
                                </View>
                            ) : null}
                        </View>
                    ) : null}
                </ModalContent>
                <Pressable style={MainStyle.button} onPress={() => setVisible(false)}>
                    <Text style={MainStyle.buttonText}>Close</Text>
                </Pressable>
            </ModalOverlay>
        </>
    )
}
