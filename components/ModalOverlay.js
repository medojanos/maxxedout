import { Modal, View, TouchableWithoutFeedback, StyleSheet, ScrollView } from "react-native";
import KeyboardView from "./KeyboardView";
import * as Var from "../style/Variables";

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.5)"
    },
    modal: {
        maxHeight: "100%",
        backgroundColor: Var.darkGray,
        padding: Var.spacing.lg,
        paddingBottom: Var.spacing.md,
        borderRadius: Var.borderRadius
    }
});

export default function ModalOverlay({children, onClose, visible}) {
    return (
        <Modal 
            animationType="fade"
            onRequestClose={onClose}
            transparent={true}
            visible={visible}>
            <View style={styles.overlay}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={StyleSheet.absoluteFill} />
                </TouchableWithoutFeedback>
                <KeyboardView style={{flex: 0, maxHeight: "80%", minHeight: "auto", width: "90%"}}>
                    <View style={styles.modal}>
                        {children}
                    </View>
                </KeyboardView>
            </View>
        </Modal>
    )
}

export function ModalContent({children, style}) {
    return (
        <ScrollView style={[{flexShrink: 1}, style]}>
            {children}
        </ScrollView>
    );
}