import React, { useCallback, useState } from "react";
import { FlatList, Text, View, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useVehicle } from "@/context/VehicleContext";
import { listFillUps } from "@/db/client";
import type { FillUp } from "@/types";

export default function FillUpsScreen() {
  const { t } = useTranslation();
  const { selectedVehicle } = useVehicle();
  const [fillUps, setFillUps] = useState<FillUp[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!selectedVehicle) return;
      listFillUps(selectedVehicle.id).then(setFillUps);
    }, [selectedVehicle])
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>{t("tabs.fillUps")}</Text>
      <FlatList
        data={fillUps}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowTitle}>
              {new Date(item.date).toLocaleDateString()}
            </Text>
            <Text style={styles.rowSubtitle}>
              {item.volume} · ${item.totalCost.toFixed(2)}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  heading: { fontSize: 22, fontWeight: "500", marginBottom: 12 },
  row: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ddd",
  },
  rowTitle: { fontSize: 15 },
  rowSubtitle: { fontSize: 13, color: "#666", marginTop: 2 },
});
