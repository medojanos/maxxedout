import { useContext } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Context } from "./Provider";

export default function useTabBarClearance() {
    const insets = useSafeAreaInsets();
    const { userData } = useContext(Context);
    const showLabels = userData.preferences?.bottomTabText === "Show";

    return { paddingBottom: (showLabels ? 60 : 50) + insets.bottom };
}
