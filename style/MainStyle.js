import * as Var from "./Variables";
import { StyleSheet } from "react-native";

export default StyleSheet.create({
    /* LAYOUT */
    content: {
        padding: Var.spacing.lg,
        backgroundColor: Var.black,
        flexGrow: 1
    },
    container : {
        padding: Var.spacing.lg,
        backgroundColor: Var.surface,
        borderRadius: Var.borderRadius,
        width: "100%",
        marginVertical: Var.spacing.sm
    },
    sectionContainer: {
        marginBottom: Var.spacing.lg + Var.spacing.sm
    },
    inlineContainer : {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: Var.spacing.sm
    },

    /* SPACING */
    spacingAfterSmall: {
        marginBottom: Var.spacing.sm
    },
    spacingVerticalSmall: {
        marginVertical: Var.spacing.sm
    },
    spacingEndSmall: {
        marginEnd: Var.spacing.sm
    },
    spacingNone: {
        margin: 0
    },
    autoMargin: {
        margin: "auto"
    },
    sectionDescription: {
        marginBottom: Var.spacing.lg
    },
    modalTitle: {
        marginBottom: Var.spacing.sm
    },

    /* HEADINGS */
    titleText : {
        color: Var.white,
        fontSize: Var.fontSize * 1.9,
        fontWeight: "700",
        letterSpacing: -0.5
    },
    screenTitle : {
        color: Var.white,
        fontSize : Var.fontSize * 1.65,
        fontWeight: "700",
        letterSpacing: -0.35
    },
    containerTitle : {
        color: Var.white,
        fontSize: Var.fontSize * 1.1,
        fontWeight: "700"
    },

    /* TEXT */
    lightText : {
        color: Var.muted,
        fontSize: Var.fontSize
    },
    strongText : {
        color: Var.white,
        fontSize: Var.fontSize,
        fontWeight: "600"
    },
    buttonText : {
        textAlign: "center",
        color: Var.white,
        paddingVertical: Var.spacing.sm,
        paddingHorizontal: Var.spacing.sm,
        fontWeight: "700",
        fontSize: Var.fontSize - 1
    },

    /* BUTTONS, INPUTS */
    button : {
        backgroundColor: Var.red,
        borderRadius: Var.borderRadius,
        marginVertical: Var.spacing.sm,
        minHeight: 40,
        justifyContent: "center"
    },
    secondaryButton : {
        backgroundColor : Var.darkGray,
        borderRadius : Var.borderRadius,
        borderColor: Var.border,
        marginVertical: Var.spacing.sm,
        borderWidth: 1,
        minHeight: 40,
        justifyContent: "center"
    },
    buttonBlock : {
        width : Var.fontSize * 6,
    },

    input : {
        backgroundColor: Var.black,
        color: Var.white,
        padding: Var.spacing.md,
        borderRadius: Var.borderRadius,
        maxWidth: "100%",
        borderWidth: 1,
        borderColor: Var.border,
        marginVertical: Var.spacing.sm
    },
    dropdown: {
        backgroundColor: Var.black,
        borderWidth: 1,
        borderColor: Var.border,
        marginVertical: Var.spacing.sm,
    },
    dropdownContainer: {
        backgroundColor: Var.black,
        borderWidth: 1,
        borderColor: Var.border,
    },
    dropdownText: {
        color: Var.white
    },
    dropdownArrow: {
        tintColor: Var.white
    },
    setInput : {
        textAlign: "center",
        width : 50,
        marginVertical: 0
    },
})