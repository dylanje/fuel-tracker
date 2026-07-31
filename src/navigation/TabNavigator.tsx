import React from "react";
import { View, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTranslation } from "react-i18next";
import DashboardScreen from "@/screens/DashboardScreen";
import FillUpsScreen from "@/screens/FillUpsScreen";
import MaintenanceScreen from "@/screens/MaintenanceScreen";
import StatsScreen from "@/screens/StatsScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import AddFillUpFab from "@/components/AddFillUpFab";

export type TabParamList = {
  Dashboard: undefined;
  FillUps: undefined;
  Maintenance: undefined;
  Stats: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

export default function TabNavigator() {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Tab.Navigator screenOptions={{ headerShown: false }}>
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: t("tabs.dashboard") }}
        />
        <Tab.Screen
          name="FillUps"
          component={FillUpsScreen}
          options={{ title: t("tabs.fillUps") }}
        />
        <Tab.Screen
          name="Maintenance"
          component={MaintenanceScreen}
          options={{ title: t("tabs.maintenance") }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{ title: t("tabs.stats") }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: t("tabs.settings") }}
        />
      </Tab.Navigator>
      <AddFillUpFab />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
