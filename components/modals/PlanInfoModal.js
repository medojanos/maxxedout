// React
import { View, Text, Pressable} from "react-native";
import { useState, useEffect, useContext } from "react";

// Misc
import { Context } from "../../misc/Provider";
import ModalOverlay, { ModalContent } from "../ModalOverlay";
import useApiFetch from "../../misc/ApiFetch";
import AlertBox from "../AlertBox";
import displayTime from "../../misc/DisplayTime";

// Style
import MainStyle from "../../style/MainStyle"

export default function PlanInfoModal({ Close, visible, id, name }) {
    const [planInfo, setPlanInfo] = useState();
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    
    const apiFetch = useApiFetch();

    const { refresh, userData } = useContext(Context);
    
    useEffect(() => {
        if (!id) return;
        setPlanInfo();
        setStatus("");
        setLoading(true);
        apiFetch("/plans/info/" + id)
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => setPlanInfo(data.data))
        .catch(() => setStatus("Network error"))
        .finally(() => setLoading(false));
    }, [id, refresh])

    function calculateEstimatedTime(exercise, set) {
        return set > 0 ?
        (set - 1) * userData.preferences?.restingTime.minutes * 60 || 300 + ((exercise - 1) * 120)
        : 0;
    }

    return (
        <ModalOverlay visible={visible} onClose={Close}>
            <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>{name} details</Text>
            <ModalContent>
                {loading ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
                <AlertBox message={status} visible={!!status} />
                {!loading && planInfo ? (
                    <>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone, MainStyle.spacingVerticalSmall]}>
                            <Text style={MainStyle.lightText}>Estimated time: </Text>
                            <Text style={MainStyle.lightText}>{displayTime(calculateEstimatedTime(planInfo.totalExercises || 0, planInfo.totalSets || 0))}</Text>
                        </View>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone, MainStyle.spacingVerticalSmall]}>
                            <Text style={MainStyle.lightText}>Total exercises: {planInfo.totalExercises}</Text>
                            <Text style={MainStyle.lightText}>Total sets: {planInfo.totalSets}</Text>
                        </View>
                        {planInfo.muscle_groups?.some(mg => mg.role === "Primary") ? (
                            <>
                                <Text style={[MainStyle.containerTitle, MainStyle.spacingVerticalSmall]}>
                                    Primary muscle groups
                                </Text>
                                {planInfo.muscle_groups
                                    .filter(mg => mg.role === "Primary")
                                    .map((mg, index) => (
                                        <View key={`${mg.muscle_group}-${index}`} style={MainStyle.inlineContainer}>
                                            <Text style={MainStyle.lightText}>{mg.muscle_group}</Text>
                                            <Text style={MainStyle.lightText}>{mg.sets} sets</Text>
                                        </View>
                                    ))}
                            </>
                        ) : null}
                        {planInfo.muscle_groups?.some(mg => mg.role === "Secondary") ? (
                            <>
                                <Text style={[MainStyle.containerTitle, MainStyle.spacingVerticalSmall]}>
                                    Secondary muscle groups
                                </Text>
                                {planInfo.muscle_groups
                                    .filter(mg => mg.role === "Secondary")
                                    .map((mg, index) => (
                                        <View key={`${mg.muscle_group}-${index}`} style={MainStyle.inlineContainer}>
                                            <Text style={MainStyle.lightText}>{mg.muscle_group}</Text>
                                            <Text style={MainStyle.lightText}>{mg.sets} sets</Text>
                                        </View>
                                    ))}
                            </>
                        ) : null}
                        {planInfo.types?.length > 0 ? <Text style={[MainStyle.containerTitle, MainStyle.spacingVerticalSmall]}>Types</Text> : null}
                        {planInfo.types?.map((type, index) => (
                            <View key={index} style={MainStyle.inlineContainer}>
                                <Text style={MainStyle.lightText}>{type.type}</Text>
                                <Text style={MainStyle.lightText}>{type.exercises} exercise</Text>
                                <Text style={MainStyle.lightText}>{type.sets} sets</Text>
                            </View>
                        ))}
                    </>
                ) : null}
            </ModalContent>
            <Pressable style={MainStyle.button} onPress={Close}>
                <Text style={MainStyle.buttonText}>Close</Text>
            </Pressable>
        </ModalOverlay>
    )
}