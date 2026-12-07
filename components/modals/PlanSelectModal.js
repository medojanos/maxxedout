// React
import { View, Text, Pressable} from "react-native";
import { useContext, useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import dayjs from "dayjs";

// Misc
import { Context } from "../../misc/Provider";
import ModalOverlay, { ModalContent } from "../ModalOverlay";
import AlertBox from "../AlertBox";
import useApiFetch from "../../misc/ApiFetch";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"


export default function PlanSelectModal({Close, visible, isOffline}) {
    const [plans, setPlans] = useState();
    const [offline, setOffline] = useState(false);

    const { setWorkout, refresh } = useContext(Context);

    const apiFetch = useApiFetch();
    const navigation = useNavigation();
    
    useEffect(() => {
        apiFetch("/plans")
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => setPlans(data.data))
        .catch(() => {
            setOffline(true);
            isOffline(true);
        })
    }, [refresh])

    return (
        <ModalOverlay visible={visible} onClose={Close}>
            <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Select a plan</Text>
            <ModalContent>
                {
                    plans ? plans.length != 0 ? 
                    plans.map(plan => (
                        <Pressable 
                            key={plan.id}
                            style={[MainStyle.secondaryButton, MainStyle.spacingAfterSmall]}
                            onPress={() => {
                                apiFetch("/plans/" + plan.id)
                                .then(async res => {
                                    if (!res.ok) throw new Error();
                                    return res.json();
                                })
                                .then(data => {
                                    setWorkout({id: plan.id, name: plan.name, started_at: dayjs().format("YYYY-MM-DD HH:mm:ss"), ownIndex : 0, plan: Array.from(data.data, exercise => ({id: exercise.id, name: exercise.name, type: exercise.type, sets: Array.from({length: exercise.sets}, () => ({"weight": "", "rep": ""}))}))});
                                    Close();
                                    navigation.navigate("Workout");
                                })
                                .catch(() => {
                                    setOffline(true);
                                    isOffline(true);
                                })
                        }}>
                            <Text style={MainStyle.buttonText}>{plan.name}</Text>
                        </Pressable>)) 
                    :
                    <Text style={[MainStyle.lightText, {fontWeight: "bold"}]}>No plans yet</Text>
                    : 
                    <AlertBox message="Could not load plans" visible={offline}></AlertBox>
                }
            </ModalContent>
            {plans?.length === 0 ? (
                <Pressable style={MainStyle.button} onPress={() => {navigation.navigate("CreatePlan"); Close();}}>
                    <Text style={MainStyle.buttonText}>Create a plan</Text>
                </Pressable>
            ) : null}
            {
                plans ?
                <Pressable
                    style={[MainStyle.secondaryButton, {borderColor: Var.red}]}
                    onPress={() => {
                        setWorkout({name: "New workout", plan: [], ownIndex : 0, started_at: dayjs().format("YYYY-MM-DD HH:mm:ss")});
                        Close();
                        navigation.navigate("Workout");
                    }}>
                    <Text style={MainStyle.buttonText}>Start a blank workout</Text>
                </Pressable> : null
            }
            <Pressable style={MainStyle.button} onPress={Close}><Text style={MainStyle.buttonText}>Close</Text></Pressable>
        </ModalOverlay>
    )
}