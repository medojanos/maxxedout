import { Modal, View, TouchableWithoutFeedback, StyleSheet, ScrollView } from "react-native";
import MainStyle from "../style/MainStyle";
import KeyboardView from "./KeyboardView";

export default function ModalOverlay({children, onClose, visible}) {
    return (
        <Modal 
            animationType="fade"
            onRequestClose={onClose}
            transparent={true}
            visible={visible}>
            <View style={MainStyle.overlay}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={StyleSheet.absoluteFill} />
                </TouchableWithoutFeedback>
                <KeyboardView style={{flex: 0, maxHeight: "80%", minHeight: "auto", width: "90%"}}>
                    <View style={MainStyle.modal}>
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