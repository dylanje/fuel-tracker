import "@/i18n"; // must be imported before anything renders text
import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { VehicleProvider } from "@/context/VehicleContext";
import RootNavigator from "@/navigation/RootNavigator";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <VehicleProvider>
          <StatusBar style="auto" />
          <RootNavigator />
        </VehicleProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
