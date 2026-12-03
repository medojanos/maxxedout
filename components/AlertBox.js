import {useEffect, useState} from "react";
import {View, Text, Pressable} from "react-native";
import MainStyle from "../style/MainStyle";
import Ionicons from "@react-native-vector-icons/ionicons";
import * as Var from "../style/Variables"

export default function AlertBox({message, heading, visible = true, onClose = () => {}, closable = true}) {
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        setDismissed(false);
    }, [visible, message, heading]);

    function dismiss() {
        setDismissed(true);
        onClose(false);
    }

    return visible && !dismissed ?
        <View style={MainStyle.alertBox}>
            {heading ?
                <View style={[MainStyle.alertRow, message && MainStyle.alertHeadingRow]}>
                    <Text style={[MainStyle.containerTitle, MainStyle.alertText]}>{heading}</Text>
                    {closable ? (
                        <Pressable
                            onPress={dismiss}
                            accessibilityRole="button"
                            accessibilityLabel="Dismiss message">
                            <Ionicons name="close" size={Var.iconSizes.sm} color={Var.red}/>
                        </Pressable>
                    ) : null}
                </View>
            : null}
            {message || (!heading && closable) ? (
                <View style={MainStyle.alertRow}>
                    {message ? <Text style={[MainStyle.lightText, MainStyle.alertText]}>{message}</Text> : null}
                    {!heading && closable ? (
                    <Pressable onPress={dismiss} accessibilityRole="button" accessibilityLabel="Dismiss message">
                        <Ionicons name="close" size={Var.iconSizes.sm} color={Var.red}/>
                    </Pressable>
                    ) : null}
                </View>
            ) : null}
        </View> : null
}