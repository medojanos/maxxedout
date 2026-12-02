// React
import { View, Text, ScrollView, Pressable, Platform, TextInput } from "react-native";
import { useState, useContext, useEffect, useRef } from "react";
import { useNavigation } from "@react-navigation/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import dayjs from "dayjs";
import * as Notifications from "expo-notifications";

// Misc
import PlanSelectModal from "../../components/modals/PlanSelectModal";
import SaveModal from "../../components/modals/SaveModal";
import CancelModal from "../../components/modals/CancelModal";
import { Context } from "../../misc/Provider";
import displayTime from "../../misc/DisplayTime";
import RandomQuote from "../../misc/RandomQuote";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle";
import AlertBox from "../../components/AlertBox";
import ModalOverlay from "../../components/ModalOverlay";

export default function Tracker() {
    const { userData, workout, setWorkout } = useContext(Context);

    const navigation = useNavigation();
    const [offline, setOffline] = useState(false);

    const durationInterval = useRef(null);
    const [durationTimer, setDurationTimer] = useState("00:00");
    
    const restingInterval = useRef(null);
    const [remainingTime, setRemainingTime] = useState(userData.preferences?.restingTime.minutes * 60 + userData.preferences?.restingTime.seconds);
    const [restingTimer, setRestingTimer] = useState(displayTime(userData.preferences?.restingTime.minutes * 60 + userData.preferences?.restingTime.seconds));
    const [endRestingTime, setEndRestingTime] = useState(null);
    const [notificationId, setNotificationId] = useState(null);

    const [saveModal, setSaveModal] = useState(false);
    const [cancelModal, setCancelModal] = useState(false);
    const [cardioModal, setCardioModal] = useState(false);
    const [planSelectModal, setPlanSelectModal] = useState(false);

    const [quote, setQuote] = useState(RandomQuote());

    const [status, setStatus] = useState("");

    const [estimatedTime, setEstimatedTime] = useState(0);

    useEffect(() => {
        if (workout?.plan) {
            setEstimatedTime(calculateEstimatedTime(workout.plan));
        }
    }, [workout?.plan]);

    useEffect(() => {
        return () => {
            if (durationInterval.current) clearInterval(durationInterval.current);
            if (restingInterval.current) clearInterval(restingInterval.current);
        };
    }, []);

    useEffect(() => {
        if (!restingInterval.current) {
            const totalSeconds = userData.preferences?.restingTime.minutes * 60 + userData.preferences?.restingTime.seconds;
            setRemainingTime(totalSeconds);
            setRestingTimer(displayTime(totalSeconds));
        }
    }, [userData]);

    useEffect(() => {
        if (!workout) return;
        clearInterval(durationInterval.current);
        durationInterval.current = setInterval(() => {
            const diff = Math.floor((Date.now() - new Date(workout.started_at)) / 1000);
            setDurationTimer(displayTime(diff));
        }, 1000);
        return () => clearInterval(durationInterval.current);
    }, [workout?.started_at]);

    async function handleTimer(action) {
        switch (action) {
            case "start":
                if (restingInterval.current || !remainingTime) return;
                const secs = Math.max(1, remainingTime);
                const end = new Date(Date.now() + secs * 1000 + 1000);
                setEndRestingTime(end);
                restingInterval.current = setInterval(() => {
                    const now = new Date();
                    const diff = Math.floor((end - now) / 1000);
                    if (diff <= 0) {
                        handleTimer("reset");
                        return;
                    }
                    setRemainingTime(diff);
                    setRestingTimer(displayTime(diff));
                }, 1000);
                if (Platform.OS != "web") {
                    const id = await Notifications.scheduleNotificationAsync({
                        content: {
                            title: "Resting time is over!",
                            body: "Get back to your workout!",
                            sound: "default",
                            priority: Notifications.AndroidNotificationPriority.HIGH,
                        },
                        trigger: {
                            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                            seconds: secs,
                            channelId: "resting-timer"
                        }
                    });
                    setNotificationId(id);
                }
                break;
            case "pause":
                clearInterval(restingInterval.current);
                restingInterval.current = null;
                if (endRestingTime) {
                    const now = new Date();
                    const diff = Math.max(0, Math.floor((endRestingTime - now) / 1000));
                    setRemainingTime(diff);
                    setRestingTimer(displayTime(diff));
                }
                if (notificationId && Platform.OS != "web") {
                    await Notifications.cancelScheduledNotificationAsync(notificationId);
                    setNotificationId(null);
                }
                break;
            case "reset":
                await handleTimer("pause");
                setEndRestingTime(null);
                const totalSeconds = userData.preferences?.restingTime.minutes * 60 + userData.preferences?.restingTime.seconds;
                setRemainingTime(totalSeconds);
                setRestingTimer(displayTime(totalSeconds));
                break;
        }
    }
    
    function calculateEstimatedTime(plan) {
        let time = 0;
        let restTime = 0;

        plan.forEach(ex => {
            ex.type === "Compound" ? restTime = 300 : restTime = 180;
            ex.sets.forEach(set => {
                if (!set.weight && !set.rep) time += restTime;
            })

            time += 120;
        })

        return time;
    }

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, MainStyle.tabContent]}>
            <AlertBox message={status} visible={!!status} />
            <Text style={[MainStyle.titleText, MainStyle.sectionDescription]}>{userData ? "Welcome, " + userData.nickname : ""}</Text>
            {
            workout ?
                <>
                    {workout.type !== "cardio" ? 
                    <>
                        <View style={[MainStyle.container, MainStyle.callout]}>
                            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                                <Text style={MainStyle.strongText}>{workout.name}</Text>
                                <Text style={MainStyle.lightText}>{durationTimer}</Text>
                            </View>
                            <Pressable
                                style={MainStyle.button}
                                onPress={() => navigation.navigate("Workout")}>
                                <Text style={MainStyle.buttonText}>Continue workout</Text>
                            </Pressable>
                        </View>
                        <View style={MainStyle.container}>
                            <View style={MainStyle.inlineContainer}>
                                <Text style={MainStyle.strongText}>Resting timer</Text>
                                <Text style={MainStyle.lightText}>{restingTimer}</Text>
                            </View>
                            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                                <Pressable
                                    onPress={() => {handleTimer("pause")}}>
                                    <Ionicons name="pause-circle" size={Var.iconSizes.xl} color={Var.gray}></Ionicons>
                                </Pressable>
                                <Pressable
                                    onPress={() => {handleTimer("start")}}>
                                    <Ionicons name="play-circle" size={Var.iconSizes.xl} color={Var.red}></Ionicons>
                                </Pressable>
                                <Pressable
                                    onPress={() => {handleTimer("reset")}}>
                                    <Ionicons name="stop-circle" size={Var.iconSizes.xl} color={Var.gray}></Ionicons>
                                </Pressable>
                            </View>
                        </View>
                    </>
                    :
                    <View style={[MainStyle.container, MainStyle.callout]}>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                                <Text style={[MainStyle.containerTitle, MainStyle.spacingEndSmall]}>{workout.name}</Text>
                                <Pressable onPress={() => setCardioModal(true)}>
                                    <Ionicons name="create" size={Var.iconSizes.sm} color={Var.red}></Ionicons>
                                </Pressable>
                            </View>
                            <Text style={MainStyle.lightText}>{durationTimer}</Text>
                        </View>
                        <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                            <Pressable style={[MainStyle.button, MainStyle.buttonBlock]}
                                onPress={() => setSaveModal(true)}>
                                <Text style={MainStyle.buttonText}>Done</Text>
                            </Pressable>
                            <Pressable 
                                style={[MainStyle.secondaryButton, MainStyle.buttonBlock]}
                                onPress={() => setCancelModal(true)}>
                                <Text style={MainStyle.buttonText}>Cancel</Text>
                            </Pressable>
                        </View>
                    </View> 
                    }
                    <ModalOverlay visible={cardioModal} onClose={() => setCardioModal(false)}>
                        <TextInput 
                            style={MainStyle.input}
                            value={workout.name} 
                            onChangeText={text => {
                                setWorkout(prev => ({...prev, name: text}));
                            }}>
                        </TextInput>
                        <Pressable style={MainStyle.button} onPress={() => setCardioModal(false)}>
                            <Text style={MainStyle.buttonText}>OK</Text>
                        </Pressable>
                    </ModalOverlay>

                    <SaveModal                        
                        saveModal = {saveModal}
                        setSaveModal = {setSaveModal}
                        setWorkout = {setWorkout}
                        body = {{
                            name: workout.name,
                            started_at: workout.started_at,
                            ended_at: dayjs().format("YYYY-MM-DD HH:mm:ss")
                        }}
                        setStatus={setStatus}
                    />
                    <CancelModal
                        cancelModal={cancelModal}
                        setCancelModal={setCancelModal}
                        setWorkout={setWorkout}
                    />
                </>
                : 
                <>
                    <View style={[MainStyle.inlineContainer, MainStyle.spacingNone, MainStyle.callout]}>
                        <View>
                            <Text style={MainStyle.containerTitle}>Choose a workout</Text>
                            <Text style={MainStyle.lightText}>Or start a blank one</Text>
                        </View>
                        <Pressable
                            onPress={() => {setPlanSelectModal(true)}}>
                            <Ionicons style={MainStyle.autoMargin} name="play-circle" size={Var.iconSizes.xl} color={Var.white}></Ionicons>
                        </Pressable> 
                    </View>
                    { !offline ? 
                        <View style={MainStyle.container}>
                            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                                <Text style={MainStyle.containerTitle}>Cardio</Text>
                                <Pressable style={[MainStyle.button, MainStyle.buttonBlock, MainStyle.spacingNone]} onPress={() => {
                                    setWorkout({name: "Cardio", type: "cardio", started_at: dayjs().format("YYYY-MM-DD HH:mm:ss")})
                                }}>
                                    <Text style={MainStyle.buttonText}>Start</Text>
                                </Pressable>
                            </View>
                        </View> 
                        : 
                        <AlertBox heading="Oops! Something went wrong." message="Please try again later." visible={offline}></AlertBox>
                    }
                </>
            }
            <View style={{flexGrow: 1, justifyContent: "center", alignItems: "center"}}>
                <Text style={MainStyle.quoteText}>
                    {quote}
                </Text>
            </View>
            <PlanSelectModal
                visible={planSelectModal}
                Close={() => setPlanSelectModal(false)}
                isOffline={setOffline}>
            </PlanSelectModal>
        </ScrollView>
    );
}