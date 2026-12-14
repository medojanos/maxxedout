// React
import { Text, Pressable } from "react-native";
import { useContext, useState } from "react";
import { useNavigation } from "@react-navigation/native";

// Misc
import ModalOverlay from "../ModalOverlay";
import useApiFetch from "../../misc/ApiFetch";

// Style
import MainStyle from "../../style/MainStyle";
import { Context } from "../../misc/Provider";

export default function SaveModal( { saveModal, setSaveModal, setWorkout, body, setStatus }) {
    const navigation = useNavigation();
    const apiFetch = useApiFetch();
    const { Refresh } = useContext(Context);
    const [loadingSave, setLoadingSave] = useState(false);

    return (
        <ModalOverlay visible={saveModal} onClose={() => setSaveModal(false)}>
            <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Are you sure you want to save this workout?</Text>
            <Pressable style={MainStyle.secondaryButton} onPress={() => setSaveModal(false)}>
                <Text style={MainStyle.buttonText}>No</Text>
            </Pressable>
            <Pressable style={MainStyle.button} disabled={loadingSave} onPress={() => { 
                setLoadingSave(true);
                apiFetch("/workouts", {
                    method: "POST",
                    body: JSON.stringify(body)
                })
                .then(() => {
                    Refresh();
                    navigation.popToTop();
                    setWorkout(null);
                    setSaveModal(false);
                })
                .catch(error => { setStatus(error.message); setSaveModal(false); })
                .finally(() => setLoadingSave(false));
            }}>
                <Text style={MainStyle.buttonText}>{loadingSave ? "Loading..." : "Yes"}</Text>
            </Pressable>
        </ModalOverlay>
    )
}