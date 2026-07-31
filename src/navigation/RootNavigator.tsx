import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TabNavigator from "./TabNavigator";
import AddFillUpScreen from "@/screens/modals/AddFillUpScreen";
import AddMaintenanceScreen from "@/screens/modals/AddMaintenanceScreen";
import AddEditVehicleScreen from "@/screens/modals/AddEditVehicleScreen";

export type RootStackParamList = {
  Tabs: undefined;
  AddFillUp: undefined;
  AddMaintenance: undefined;
  AddEditVehicle: { vehicleId?: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Tabs"
          component={TabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Group screenOptions={{ presentation: "modal" }}>
          <Stack.Screen
            name="AddFillUp"
            component={AddFillUpScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddMaintenance"
            component={AddMaintenanceScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddEditVehicle"
            component={AddEditVehicleScreen}
            options={{ headerShown: false }}
          />
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
