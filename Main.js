// React
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator} from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useContext } from "react";
import { Platform } from "react-native";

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
import Ionicons from "@react-native-vector-icons/ionicons";
import * as Var from "./style/Variables";
import MainStyle from "./style/MainStyle";

const Tab = createBottomTabNavigator();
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
  const showTabLabels = userData.preferences?.bottomTabText === "Show";
  return (
    <Tab.Navigator
        initialRouteName="Tracker"
        screenOptions={({ route }) => ({
          headerTitle: "MaxxedOut",
          headerStatusBarHeight: Platform.OS === "android" ? 20 : 0,
          headerStyle: { backgroundColor: Var.black },
          headerShadowVisible: false,
          headerTitleStyle: {
            color: Var.white,
            fontSize: 21,
            fontWeight: "700",
            letterSpacing: -0.3
          },

          tabBarStyle: showTabLabels
            ? MainStyle.tabBar
            : [MainStyle.tabBar, MainStyle.tabBarIconOnly],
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
        screenOptions={() => ({
          headerStyle : {backgroundColor: Var.darkGray},
          headerShadowVisible: false,
          headerBackButtonDisplayMode : "generic",
          headerTintColor: Var.white
        })}>
        <Stack.Screen name="Home" component={Home} options={{header: () => null}}/>
        <Stack.Screen name="CreatePlan" component={CreatePlan} options={{headerTitle: "Create Plan", headerBackButtonDisplayMode: "minimal", headerTitleStyle: MainStyle.strongText}}/>
        <Stack.Screen name="Workout" component={Workout} options={{headerBackButtonDisplayMode: "minimal", headerTitle: workout?.name, headerTitleStyle: MainStyle.screenTitle}}/>
      </Stack.Navigator>
    </NavigationContainer>
  )
}