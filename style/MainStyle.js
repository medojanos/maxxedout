import * as Var from "./Variables";
import { StyleSheet } from "react-native";

export const tabBarHeight = {
    withLabels: 76,
    iconsOnly: 64
};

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
    callout: {
        backgroundColor: Var.darkGray,
        borderRadius: Var.borderRadius,
        borderLeftWidth: 3,
        borderLeftColor: Var.red,
        padding: Var.spacing.lg
    },
    inlineContainer : {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: Var.spacing.sm
    },
    exerciseListItem: {
        backgroundColor: Var.surface,
        paddingHorizontal: Var.spacing.md,
        paddingVertical: Var.spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Var.border
    },
    exerciseListItemText: {
        fontSize: 15,
        color: Var.white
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
    },
    tabBar: {
        position: "absolute",
        height: tabBarHeight.withLabels,
        borderTopLeftRadius: Var.borderRadius,
        borderTopRightRadius: Var.borderRadius,
        backgroundColor: Var.darkGray,
        paddingHorizontal: Var.spacing.md,
        paddingTop: Var.spacing.sm,
        paddingBottom: Var.spacing.sm,
        borderTopWidth: 0,
        elevation: 0
    },
    tabBarIconOnly: {
        height: tabBarHeight.iconsOnly
    },
    tabBarIconPadding: {
        paddingVertical: Var.spacing.sm / 2
    },
    tabBarItem: {
        borderRadius: Var.borderRadius,
        overflow: "hidden",
        marginVertical: Var.spacing.sm / 2
    },
    mainHeaderTitle: {
        color: Var.white,
        fontSize: 21,
        fontWeight: "700"
    },
    calendar: {
        backgroundColor: Var.darkGray,
        borderRadius: Var.borderRadius,
        padding: Var.spacing.md,
        marginBottom: Var.spacing.lg,
        overflow: "hidden"
    },
    calendarArrow: {
        backgroundColor: Var.black,
        borderRadius: Var.borderRadius,
        padding: Var.spacing.sm
    },

    /* SPACING */
    spacingAfterSmall: {
        marginBottom: Var.spacing.sm
    },
    spacingVerticalSmall: {
        marginVertical: Var.spacing.sm
    },
    spacingHorizontalSmall: {
        marginHorizontal: Var.spacing.sm
    },
    spacingRightSmall: {
        marginRight: Var.spacing.sm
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
    centerVertically: {
        marginVertical: "auto"
    },
    bottomSection: {
        marginBottom: Var.spacing.lg,
        marginTop: "auto"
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
    quoteText : {
        fontStyle: "italic", 
        textAlign: "center",
        color: Var.muted,
        fontSize: Var.fontSize
    },
    forgotPasswordLink: {
        textAlign: "center",
        textDecorationLine: "underline",
        fontSize: 15
    },

    link : {
        color: Var.red,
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
        borderRadius: Var.borderRadius - 4,
        maxWidth: "100%",
        borderWidth: 1,
        borderColor: Var.border,
        marginVertical: Var.spacing.sm,
        minHeight: 46
    },
    setInput : {
        textAlign: "center",
        width : 50,
        marginVertical: 0
    },

    /* COMPONENTS */
    overlay : {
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
    },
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
    divider: {
        height: 1,
        backgroundColor: Var.border,
        marginVertical: Var.spacing.md,
    }
})