// React
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { BottomTabBar } from "@react-navigation/bottom-tabs";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useContext } from "react";
import { Platform } from "react-native";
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
import * as Var from "./style/Variables";
import MainStyle from "./style/MainStyle";

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();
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
        tabBar={(props) => <BottomTabBar {...props} insets={insets} />}
        screenOptions={({ route }) => ({
          lazy: true,
          swipeEnabled: true,
          tabBarStyle: showTabLabels
            ? [MainStyle.tabBar, { bottom: insets.bottom }]
            : [MainStyle.tabBar, MainStyle.tabBarIconOnly, { bottom: insets.bottom}],
          tabBarActiveTintColor: Var.red,
          tabBarInactiveTintColor: Var.muted,
          tabBarActiveBackgroundColor: Var.gray,
          tabBarItemStyle: MainStyle.tabBarItem,
          tabBarIconStyle: showTabLabels ? undefined : MainStyle.tabBarIconPadding,
          tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginTop: 4 },
          tabBarShowLabel: showTabLabels,
          tabBarHideOnKeyboard : true,

          tabBarIcon: ({ color }) => {
            const icons = {
              Statistics: "stats-chart",
              Logs: "calendar",
              Tracker: "barbell",
              Plans: "list",
              Settings: "settings",
            };
            return <Ionicons name={icons[route.name]} size={Var.iconSizes.lg} color={color}/>;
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
          headerTitleStyle: MainStyle.mainHeaderTitle
        }}/>
        <Stack.Screen name="CreatePlan" component={CreatePlan} options={{headerTitle: "Create Plan.", headerBackButtonDisplayMode: "minimal", headerTitleStyle: MainStyle.mainHeaderTitle}}/>
        <Stack.Screen name="Workout" component={Workout} options={{headerTitle: workout?.name, headerBackButtonDisplayMode: "minimal", headerTitleStyle: MainStyle.mainHeaderTitle}}/>
      </Stack.Navigator>
    </NavigationContainer>
  )
}