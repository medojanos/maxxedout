import {useEffect, useState} from "react";
import {View, Text, Pressable, StyleSheet} from "react-native";
import MainStyle from "../style/MainStyle";
import { Ionicons } from "@expo/vector-icons";
import * as Var from "../style/Variables"

const styles = StyleSheet.create({
    alertBox: {
        borderRadius: Var.borderRadius,
        borderColor: Var.border,
        backgroundColor: Var.darkGray,
        padding: Var.spacing.md,
        borderWidth: 1,
        borderLeftWidth: 3,
        borderLeftColor: Var.red,
        marginVertical: Var.spacing.sm,
        width: "100%"
    },
    alertRow: {
        flexDirection: "row",
        alignItems: "center"
    },
    alertHeadingRow: {
        marginBottom: Var.spacing.sm
    },
    alertText: {
        flex: 1
    }
});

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
        <View style={styles.alertBox}>
            {heading ?
                <View style={[styles.alertRow, message && styles.alertHeadingRow]}>
                    <Text style={[MainStyle.containerTitle, styles.alertText]}>{heading}</Text>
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
                <View style={styles.alertRow}>
                    {message ? <Text style={[MainStyle.lightText, styles.alertText]}>{message}</Text> : null}
                    {!heading && closable ? (
                    <Pressable onPress={dismiss} accessibilityRole="button" accessibilityLabel="Dismiss message">
                        <Ionicons name="close" size={Var.iconSizes.sm} color={Var.red}/>
                    </Pressable>
                    ) : null}
                </View>
            ) : null}
        </View> : null
}