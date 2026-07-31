import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useVehicle } from "@/context/VehicleContext";
import { getVehicleDisplayName } from "@/db/client";

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { selectedVehicle } = useVehicle();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>{t("tabs.dashboard")}</Text>
      <Text style={styles.subheading}>
        {selectedVehicle
          ? getVehicleDisplayName(selectedVehicle)
          : t("settings.addVehicle")}
      </Text>
      {/* Last fill-up, MPG trend snippet, and next maintenance due
          get wired in here once the underlying screens are built out. */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  heading: { fontSize: 22, fontWeight: "500" },
  subheading: { fontSize: 15, color: "#666", marginTop: 4 },
});
