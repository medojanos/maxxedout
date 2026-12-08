import { useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Context } from "./Provider";
import { tabBarHeight } from "../style/MainStyle";

export default function useTabBarClearance() {
    const insets = useSafeAreaInsets();
    const { userData } = useContext(Context);
    const height = userData?.preferences?.bottomTabText === "Show"
        ? tabBarHeight.withLabels
        : tabBarHeight.iconsOnly;

    return { paddingBottom: height + insets.bottom };
}