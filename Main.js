// React
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { BottomTabBar } from "@react-navigation/bottom-tabs";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useContext } from "react";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Main Screens
import Statistics from "./screens/main/Statistics";
import Logs from "./screens/main/Logs";
import Tracker from "./screens/main/Tracker";
import Plans from "./screens/main/Plans";
import Settings from "./screens/main/Settings";
// Misc Screens
import Workout from "./screens/misc/Workout"
import CreatePlan from "./screens/misc/CreatePlan"

// Misc 
import { Context } from "./misc/Provider";

// Style
import { Ionicons } from "@expo/vector-icons";
import { PlatformPressable } from "@react-navigation/elements";
import * as Var from "./style/Variables";

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();
const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    borderRadius: Var.borderRadius,
    backgroundColor: Var.darkGray,
    marginHorizontal: Var.spacing.md,
    borderTopWidth: 0
  },
  tabBarItem: {
    borderRadius: Var.borderRadius,
    overflow: "hidden",
  },
  tabBarButton: {
    justifyContent: "center"
  },
  mainHeaderTitle: {
    color: Var.white,
    fontSize: 21,
    fontWeight: "700"
  }
});
const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Var.black,
    card: Var.black
  }
};
function Home() {
  const {userData} = useContext(Context);
  const insets = useSafeAreaInsets();
  const showTabLabels = userData.preferences?.bottomTabText === "Show";
  return (
    <Tab.Navigator
        initialRouteName="Tracker"
        tabBarPosition="bottom"
        tabBar={(props) => <BottomTabBar {...props} insets={{...insets, bottom: 0}} />}
        screenOptions={({ route }) => ({
          swipeEnabled: true,
          tabBarStyle: [styles.tabBar, { height: showTabLabels ? 60 : 50, bottom: insets.bottom }],
          tabBarActiveTintColor: Var.red,
          tabBarInactiveTintColor: Var.muted,
          tabBarActiveBackgroundColor: Var.gray,
          tabBarItemStyle: styles.tabBarItem,
          tabBarButton: (props) => (
            <PlatformPressable {...props} style={[props.style, styles.tabBarButton]} />
          ),
          tabBarLabelStyle: { fontSize: 11, fontWeight: "600"},
          tabBarShowLabel: showTabLabels,
          tabBarHideOnKeyboard : true,
          tabBarIcon: ({ color, size }) => {
            const icons = {
              Statistics: "stats-chart",
              Logs: "calendar",
              Tracker: "barbell",
              Plans: "list",
              Settings: "settings",
            };
            return <Ionicons name={icons[route.name]} size={size} color={color}/>;
          },
        })}>
        <Tab.Screen name="Statistics" component={Statistics} />
        <Tab.Screen name="Logs" component={Logs} />
        <Tab.Screen name="Tracker" component={Tracker} />
        <Tab.Screen name="Plans" component={Plans} />
        <Tab.Screen name="Settings" component={Settings} />
      </Tab.Navigator>
  )
}

export default function Main() {
  const {workout} = useContext(Context);
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "generic",
          headerTintColor: Var.white
        }}>
        <Stack.Screen name="Home" component={Home} options={{
          headerTitle: "MaxxedOut",
          headerStatusBarHeight: Platform.OS === "android" ? 20 : 0,
          headerTitleStyle: styles.mainHeaderTitle
        }}/>
        <Stack.Screen name="CreatePlan" component={CreatePlan} options={{headerTitle: "Create Plan.", headerBackButtonDisplayMode: "minimal", headerTitleStyle: styles.mainHeaderTitle}}/>
        <Stack.Screen name="Workout" component={Workout} options={{headerTitle: workout?.name, headerBackButtonDisplayMode: "minimal", headerTitleStyle: styles.mainHeaderTitle}}/>
      </Stack.Navigator>
    </NavigationContainer>
  )
}