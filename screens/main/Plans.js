// React
import { View, Text, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect, useContext } from "react";
import { useNavigation } from "@react-navigation/native";

// Misc
import PlanModal from "../../components/modals/PlanModal";
import PlanInfoModal from "../../components/modals/PlanInfoModal";
import { Context } from "../../misc/Provider";
import useApiFetch from "../../misc/ApiFetch";
import useTabBarClearance from "../../misc/useTabBarClearance";

//Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle"
import AlertBox from "../../components/AlertBox";

export default function Plans() {
    const [planModal, setPlanModal] = useState(false);
    const [planInfoModal, setPlanInfoModal] = useState(false);
    const [plans, setPlans] = useState();
    const [loading, setLoading] = useState(true);
    const [planId, setPlanId] = useState();
    const [planName, setPlanName] = useState();

    const [alert, setAlert] = useState(false);

    const { refresh } = useContext(Context);
    const tabBarClearance = useTabBarClearance();
    
    const apiFetch = useApiFetch();
    const navigation = useNavigation();

    useEffect(() => {
        setLoading(true);
        setPlans();
        setAlert(false);
        apiFetch("/plans")
        .then(async res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            setPlans(data.data);
            setAlert(false);
        })
        .catch(() => setAlert(true))
        .finally(() => setLoading(false));
    }, [refresh])

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, tabBarClearance]}>
            <Text style={MainStyle.screenTitle}>Plans.</Text>
            <Text style={[MainStyle.lightText, MainStyle.sectionDescription]}>Create or edit your training plans</Text>
            <Pressable style={MainStyle.button} onPress={() => {navigation.navigate("CreatePlan")}}>
                <Ionicons style={MainStyle.autoMargin} name="add-circle" size={Var.iconSizes.xl} color={Var.black}></Ionicons>
            </Pressable>
            {loading ? <Text style={MainStyle.lightText}>Loading...</Text> : null}
            {!loading && (
                plans ? plans.length > 0 ? 
                plans.map(plan => (
                    <View key={plan.id} style={MainStyle.container}>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                            <Text style={MainStyle.containerTitle}>{plan.name}</Text>
                            <Pressable onPress={() => {
                                setPlanId(plan.id);
                                setPlanName(plan.name);
                                setPlanInfoModal(true);
                            }}>
                                <Ionicons name="information-circle-outline" size={Var.iconSizes.md} color={Var.white}></Ionicons>
                            </Pressable>
                        </View>
                        <Pressable style={MainStyle.secondaryButton} onPress={() => {
                            setPlanId(plan.id);
                            setPlanName(plan.name);
                            setPlanModal(true);
                        }}>
                            <Text style={MainStyle.buttonText}>Edit</Text>
                        </Pressable>
                    </View>
                )) 
                : 
                <Text style={MainStyle.lightText}>Your plans will be displayed here!</Text>
                :
                <AlertBox message="Could not load plans" visible={alert}></AlertBox>
            )}
            <PlanModal visible={planModal} Close={() => setPlanModal(false)} id={planId} name={planName}></PlanModal>
            <PlanInfoModal visible={planInfoModal} Close={() => setPlanInfoModal(false)} id={planId} name={planName}></PlanInfoModal>
        </ScrollView>
    );
}