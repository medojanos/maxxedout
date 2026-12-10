import { View, Text, ScrollView, Pressable, TextInput, Linking, StyleSheet } from "react-native";
import { useContext, useState } from "react";
import DropDownPicker from 'react-native-dropdown-picker';
import { Ionicons } from "@expo/vector-icons";

// Misc
import { Context } from "../../misc/Provider";
import RandomName from "../../misc/RandomName";
import Constants from 'expo-constants';
import ModalOverlay, { ModalContent } from "../../components/ModalOverlay";
import useApiFetch from "../../misc/ApiFetch";
import useTabBarClearance from "../../misc/useTabBarClearance";

// Style
import * as Var from "../../style/Variables"
import MainStyle from "../../style/MainStyle";
import Divider from "../../components/Divider";
import AlertBox from "../../components/AlertBox";

const styles = StyleSheet.create({
    spacingHorizontalSmall: {
        marginHorizontal: Var.spacing.sm
    },
    link: {
        color: Var.red,
        fontWeight: "600"
    }
});

export default function Settings() {
    const {userData, Logout, setUserData} = useContext(Context);
    const tabBarClearance = useTabBarClearance();

    const [nicknameModal, setNicknameModal] = useState(false);
    const [newNickname, setNewNickname] = useState("");
    const [status, setStatus] = useState("");
    const [passwordModal, setPasswordModal] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newRepassword, setNewRepassword] = useState("");
    const [pwdStrength, setPwdStrength] = useState("");
    const [picker, setPicker] = useState(false);
    const [loadingNickname, setLoadingNickname] = useState(false);
    const [loadingPassword, setLoadingPassword] = useState(false);

    const apiFetch = useApiFetch();

    function evaluatePwdStrength(password){
        setStatus("");
        let score = 0;

        if(password.length >= 8) score += 2;
        if(password.length >= 12) score++;
        if(/[a-z]/.test(password)) score++;
        if(/[A-Z]/.test(password)) score++;
        if(/[0-9]/.test(password)) score++;
        if(/[^A-Za-z0-9]/.test(password)) score++;
    
        if (score == 7) setPwdStrength("Very strong")
        else if (score >= 6) setPwdStrength("Strong")
        else if (score > 4) setPwdStrength("Medium")
        else if (score > 0) setPwdStrength("Weak")
        else if (score == 0) setPwdStrength("")

        setNewPassword(password)
    }

    return (
        <ScrollView contentContainerStyle={[MainStyle.content, tabBarClearance]}>
            <View>
                <Text style={MainStyle.screenTitle}>Settings.</Text>
                <Text style={[MainStyle.lightText, MainStyle.sectionDescription]}>Manage your account and preferences</Text>
            </View>
            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                <Text style={MainStyle.containerTitle}>Profile</Text>
                <Ionicons name="person-circle" color={Var.red} size={Var.iconSizes.lg}></Ionicons>
            </View>
            <View style={[MainStyle.container, MainStyle.sectionContainer]}>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Text style={MainStyle.lightText}>Nickname: </Text>
                    <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                        <Text style={[MainStyle.lightText, MainStyle.spacingEndSmall]}>{userData.nickname}</Text>
                        <Pressable onPress={() => {setNewNickname(userData.nickname); setNicknameModal(true); setStatus(null);}}>
                            <Ionicons name="create" color={Var.red} size={Var.iconSizes.sm}></Ionicons>
                        </Pressable>
                    </View>
                </View>
                <Divider/>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Text style={MainStyle.lightText}>E-mail: </Text>
                    <Text style={MainStyle.lightText}>{userData.email}</Text>
                </View>
            </View>
            <ModalOverlay visible={nicknameModal} onClose={() => setNicknameModal(false)}>
                <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Edit nickname</Text>
                <ModalContent>
                    <AlertBox message={status} visible={!!status} />
                    <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                        <TextInput
                            value={newNickname}
                            placeholder="Enter new nickname..."
                            style={[MainStyle.input, {width: "60%"}]}
                            onChangeText={text => {
                                if (text.length > 20) return setStatus("Nickname cannot be longer than 20 characters");
                                setNewNickname(text);
                            }}>
                        </TextInput>
                        <Pressable onPress={() => {setNewNickname(RandomName());}}>
                            <Ionicons name="dice-outline" color={Var.red} size={Var.iconSizes.md}></Ionicons>
                        </Pressable>
                    </View>
                </ModalContent>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Pressable style={[MainStyle.button, MainStyle.buttonBlock]} disabled={loadingNickname} onPress={() => {
                        setLoadingNickname(true);
                        setStatus("");
                        apiFetch("/users", {
                            method: "PATCH",
                            body: JSON.stringify({
                                "nickname" : newNickname
                            })
                        })
                        .then(async res => {
                            const data = await res.json();
                            if (!res.ok) throw new Error(data.error)
                            setUserData(prev => ({...prev, nickname: newNickname}));
                            setStatus(data.message);
                        })
                        .catch(err => setStatus(err.message)).finally(() => setLoadingNickname(false));
                    }}>
                        <Text style={MainStyle.buttonText}>{loadingNickname ? "Loading..." : "Save"}</Text>
                    </Pressable>
                    <Pressable style={[MainStyle.secondaryButton, MainStyle.buttonBlock]} onPress={() => setNicknameModal(false)}>
                        <Text style={MainStyle.buttonText}>Close</Text>
                    </Pressable>
                </View>
            </ModalOverlay>
            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                <Text style={MainStyle.containerTitle}>Preferences</Text>
                <Ionicons name="contrast" color={Var.red} size={Var.iconSizes.lg}></Ionicons>
            </View>
            <View style={[MainStyle.container, MainStyle.sectionContainer, {zIndex: 1}]}>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Text style={MainStyle.lightText}>Resting time:</Text>
                    <View style={[MainStyle.inlineContainer, MainStyle.spacingNone, {justifyContent: "center"}]}>
                        <TextInput
                            keyboardType="numeric"
                            style={[MainStyle.input, MainStyle.setInput, styles.spacingHorizontalSmall]}
                            value={userData.preferences?.restingTime.minutes.toString() || 0}
                            onChangeText={text => {
                                if (text !== "" && !/^\d+$/.test(text) || Number(text) > 59) return;
                                setUserData(prev => ({...prev, preferences: {...prev.preferences, restingTime: {...prev.preferences.restingTime, minutes: Number(text)}}}));
                                }}>
                        </TextInput>
                        <Text style={MainStyle.strongText}>:</Text>
                        <TextInput
                            keyboardType="numeric"
                            style={[MainStyle.input, MainStyle.setInput, styles.spacingHorizontalSmall]}
                            value={userData.preferences?.restingTime.seconds.toString()}
                            onChangeText={text => {
                                if (text !== "" && !/^\d+$/.test(text) || Number(text) > 59) return;
                                setUserData(prev => ({...prev, preferences: {...prev.preferences, restingTime: {...prev.preferences.restingTime, seconds: Number(text)}}}));
                                }}>
                        </TextInput>
                    </View>
                </View>
                <Divider/>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Text style={MainStyle.lightText}>Bottom tab text: </Text>
                    <DropDownPicker
                        listMode="SCROLLVIEW"
                        open={picker}
                        setOpen={setPicker}
                        containerStyle={{width: "30%"}}
                        style={MainStyle.input}
                        textStyle={{color: Var.white}}
                        value={userData.preferences?.bottomTabText || "Show"}
                        arrowIconStyle={{tintColor: Var.white}}
                        dropDownContainerStyle={MainStyle.input}
                        items={[{label: "Show", value: "Show"}, {label: "Hide", value: "Hide"}]}
                        setValue={value => setUserData(prev => ({...prev, preferences: {...prev.preferences, bottomTabText: value()}}))}>
                    </DropDownPicker>
                </View>
            </View>
            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                <Text style={MainStyle.containerTitle}>Account</Text>
                <Ionicons name="key" color={Var.red} size={Var.iconSizes.lg}></Ionicons>
            </View>
            <View style={MainStyle.sectionContainer}>
                <Pressable style={MainStyle.secondaryButton}>
                    <Text style={MainStyle.buttonText} onPress={() => {setPasswordModal(true); setPwdStrength("")}}>Password reset</Text>
                </Pressable>
                <Pressable 
                    style={[MainStyle.secondaryButton, {borderColor: Var.red}]} 
                    onPress={() => Linking.openURL(Constants.expoConfig.extra.WEB_URL + "/delete-account")}>
                    <View style={[MainStyle.inlineContainer, {justifyContent: "center", marginBottom: 0}]}>
                        <Text style={MainStyle.buttonText}>Delete account</Text>
                        <Ionicons name="link" color={Var.white} size={Var.iconSizes.sm}></Ionicons>
                    </View>
                </Pressable>
                <Pressable style={MainStyle.button} onPress={() => Logout()}>
                    <Text style={MainStyle.buttonText}>Logout</Text>
                </Pressable>
            </View>
            <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                <Text style={MainStyle.containerTitle}>About</Text>
                <Ionicons name="information-circle" color={Var.red} size={Var.iconSizes.lg}></Ionicons>
            </View>
            <View style={MainStyle.container}>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Text style={MainStyle.strongText}>Version</Text>
                    <Text style={MainStyle.lightText}>v{Constants.expoConfig.version}</Text>
                </View>
                <Divider></Divider>
                <View>
                    <Text style={MainStyle.strongText}>Contact</Text>
                    <Text style={[MainStyle.lightText, styles.link]} onPress={() => Linking.openURL("mailto:maxxedout@meadowhub.net")}>
                        maxxedout@meadowhub.net
                    </Text>
                </View>
            </View>
            <ModalOverlay visible={passwordModal} onClose={() => setPasswordModal(false)}>
                <Text style={[MainStyle.containerTitle, MainStyle.modalTitle]}>Edit password</Text>
                <ModalContent>
                    <AlertBox message={status} visible={!!status} />
                    <TextInput
                        secureTextEntry
                        placeholder="Enter current password..."
                        style={MainStyle.input}
                        onChangeText={setCurrentPassword}>
                    </TextInput>
                    <TextInput
                        secureTextEntry
                        placeholder="Enter new password..."
                        style={MainStyle.input}
                        onChangeText={evaluatePwdStrength}>
                    </TextInput>
                    <TextInput
                        secureTextEntry
                        placeholder="Reenter new password..."
                        style={MainStyle.input}
                        onChangeText={setNewRepassword}>
                    </TextInput>
                    {pwdStrength ? <Text style={MainStyle.strongText}>{pwdStrength}</Text> : null}
                </ModalContent>
                <View style={[MainStyle.inlineContainer, MainStyle.spacingNone]}>
                    <Pressable style={[MainStyle.button, MainStyle.buttonBlock]} disabled={loadingPassword} onPress={() => {
                        setStatus("");
                        if (pwdStrength == "") return setStatus("Enter valid password")
                        if (pwdStrength == "Weak") return setStatus("Password is too weak");
                        if (newPassword != newRepassword) return setStatus("Passwords do not match");
                        setLoadingPassword(true);
                        apiFetch("/users", {
                            method: "PATCH",
                            body: JSON.stringify({
                                "password": newPassword,
                                "currentPassword": currentPassword
                            })
                        })
                        .then(async res => {
                            const data = await res.json();
                            if (!res.ok) throw new Error(data.error)
                            setStatus(data.message);
                        })
                        .catch(err => setStatus(err.message)).finally(() => setLoadingPassword(false));
                    }}>
                        <Text style={MainStyle.buttonText}>{loadingPassword ? "Loading..." : "Save"}</Text>
                    </Pressable>
                    <Pressable style={[MainStyle.secondaryButton, MainStyle.buttonBlock]} onPress={() => setPasswordModal(false)}>
                        <Text style={MainStyle.buttonText}>Close</Text>
                    </Pressable>
                </View>
            </ModalOverlay>
        </ScrollView>
    );
}
