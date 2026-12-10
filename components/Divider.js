import { View } from "react-native";
import * as Var from "../style/Variables";

export default function Divider() {
    return <View style={{height: 1, backgroundColor: Var.border, marginVertical: Var.spacing.md}} />;
}
