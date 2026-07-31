import React, { useCallback, useState } from "react";
import { Text, View, StyleSheet, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useVehicle } from "@/context/VehicleContext";
import { computeAverageEconomy } from "@/db/client";

type Segment = "mileage" | "spend";

export default function StatsScreen() {
  const { t } = useTranslation();
  const { selectedVehicle } = useVehicle();
  const [segment, setSegment] = useState<Segment>("mileage");
  const [avgEconomy, setAvgEconomy] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!selectedVehicle) return;
      computeAverageEconomy(selectedVehicle.id).then(setAvgEconomy);
    }, [selectedVehicle])
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>{t("tabs.stats")}</Text>

      <View style={styles.segmentRow}>
        <Pressable onPress={() => setSegment("mileage")}>
          <Text
            style={[styles.segment, segment === "mileage" && styles.segmentActive]}
          >
            {t("stats.mpgTrend")}
          </Text>
        </Pressable>
        <Pressable onPress={() => setSegment("spend")}>
          <Text
            style={[styles.segment, segment === "spend" && styles.segmentActive]}
          >
            {t("stats.spendTrend")}
          </Text>
        </Pressable>
      </View>

      {segment === "mileage" && (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t("stats.avgMpg")}</Text>
          <Text style={styles.cardValue}>
            {avgEconomy !== null ? avgEconomy.toFixed(1) : "—"}
          </Text>
        </View>
      )}
      {/* Chart.js/gifted-charts rendering and the maintenance cost
          history list from the mockup slot in here. */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  heading: { fontSize: 22, fontWeight: "500", marginBottom: 12 },
  segmentRow: { flexDirection: "row", gap: 16, marginBottom: 16 },
  segment: { fontSize: 14, color: "#888" },
  segmentActive: { color: "#0F6E56", fontWeight: "500" },
  card: { backgroundColor: "#F1EFE8", borderRadius: 8, padding: 16 },
  cardLabel: { fontSize: 13, color: "#666" },
  cardValue: { fontSize: 24, fontWeight: "500", marginTop: 4 },
});
