// React
import { View, Text, TextInput, Pressable, Linking, StyleSheet } from "react-native";
import { useContext, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Misc
import { Context } from "../../misc/Provider";
import Constants from 'expo-constants';
import { setData } from "../../misc/Storage";
import { parseApiResponse } from "../../misc/ApiFetch";

// Style
import * as Var from "../../style/Variables";
import MainStyle from "../../style/MainStyle";
import AlertBox from "../../components/AlertBox";

const styles = StyleSheet.create({
    centerVertically: {
        marginVertical: "auto"
    },
    bottomSection: {
        marginBottom: Var.spacing.lg,
        marginTop: "auto"
    },
    forgotPasswordLink: {
        textAlign: "center",
        textDecorationLine: "underline",
        fontSize: 15
    }
});

export default function Login() {
    const insets = useSafeAreaInsets();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState(null); 
    const [heading, setHeading] = useState(null);
    const [alert, setAlert] = useState(false);
    const [loading, setLoading] = useState(false);

    const { setRefreshToken, setAccessToken, setUserData } = useContext(Context);

    async function Authenticate() {
        if (loading) return;
        setLoading(true);
        setAlert(false)
        setHeading(null)
        setStatus(null)
        try {
            const res = await fetch(Constants.expoConfig.extra.API_URL + "/auth/login", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            })

            const data = await parseApiResponse(res);

            await Promise.all([
                setData("refresh_token", data.data.refresh_token),
                setData("access_token", data.data.access_token),
            ]);
            setRefreshToken(data.data.refresh_token);
            setAccessToken(data.data.access_token);
            setUserData(data.data.userData);
        }
        catch (error) {
            setAlert(true)
            setHeading("Oops! Something went wrong.")
            setStatus(error.message || "Please try again later.")
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={[MainStyle.content, {paddingBottom: insets.bottom}]}>
            <View style={{height: "10%", alignItems: "center", justifyContent: "center"}}>
                <Text style={MainStyle.titleText}>MaxxedOut</Text>
            </View>
            <View style={{height: "50%"}}>
                <View style={styles.centerVertically}>
                    <Text style={[MainStyle.screenTitle, {textAlign: "center"}]}>Log In</Text>
                    <TextInput 
                        placeholder="Enter your email..."
                        style={MainStyle.input}
                        onChangeText={setEmail}/>
                    <TextInput 
                        placeholder="Enter your password..."
                        style={MainStyle.input}
                        onChangeText={setPassword}
                        secureTextEntry/>
                <AlertBox heading={heading} message={status} onClose={() => setAlert(false)} visible={alert}/>
                </View>
            </View>
            <View style={{height: "40%"}}>
                <Pressable
                    disabled={loading}
                    onPress={Authenticate}
                    style={MainStyle.button}>
                    <Text style={MainStyle.buttonText}>{loading ? "Loading..." : "Login"}</Text>
                </Pressable>
                <Pressable
                    onPress={() => {Linking.openURL(Constants.expoConfig.extra.WEB_URL + "/password-recovery")}}>
                    <Text style={[MainStyle.strongText, styles.forgotPasswordLink]}>Forgot password?</Text>
                </Pressable>
                <View style={styles.bottomSection}>
                    <View style={[MainStyle.inlineContainer, MainStyle.autoMargin]}>
                        <Text style={[MainStyle.lightText, MainStyle.spacingEndSmall]}>Don't have an account?</Text>
                        <Pressable
                            onPress={() => {Linking.openURL(Constants.expoConfig.extra.WEB_URL + "/registration")}}>
                            <Text style={MainStyle.strongText}>Register here!</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </View>
    );
}
