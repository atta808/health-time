import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

// Import your screens
import PlanScreen from "../screens/PlanScreen";
import HabitScreen from "../screens/HabitScreen";
import TimeTableScreen from "../screens/TimeTableScreen";
const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false, // We already built custom headers in the screens
          tabBarActiveTintColor: "#1A73E8", // Primary Blue
          tabBarInactiveTintColor: "#4A4A4A", // Secondary Grey
          tabBarStyle: {
            backgroundColor: "#FFFFFF",
            borderTopWidth: 1,
            borderTopColor: "#E0E0E0",
            height: 65,
            paddingBottom: 10,
            paddingTop: 10,
            elevation: 8, // Clean shadow on Android
            shadowColor: "#000", // Clean shadow on iOS
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
            fontFamily: "sans-serif", // Clean typography
          },
          tabBarIcon: ({ color, size }) => {
            let iconName;
            if (route.name === "Action Plan") {
              iconName = "list-outline";
            } else if (route.name === "Controller") {
              iconName = "hardware-chip-outline"; // Gives a technical/system vibe
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Action Plan" component={PlanScreen} />
        <Tab.Screen name="Controller" component={HabitScreen} />
        <Tab.Screen
          name="Schedule"
          component={TimeTableScreen}
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="time-outline" size={size} color={color} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
