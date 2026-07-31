import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useVehicle } from "@/context/VehicleContext";
import { listMaintenanceTypes } from "@/db/client";
import type { MaintenanceType } from "@/types";

export default function AddMaintenanceScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { selectedVehicle } = useVehicle();
  const [types, setTypes] = useState<MaintenanceType[]>([]);
  const [selectedType, setSelectedType] = useState<MaintenanceType | null>(null);
  const [odometer, setOdometer] = useState("");
  const [cost, setCost] = useState("");

  useEffect(() => {
    listMaintenanceTypes().then(setTypes);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t("maintenance.addTitle")}</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.close}>×</Text>
        </Pressable>
      </View>
      <Text style={styles.subtitle}>{t("maintenance.pickType")}</Text>

      <FlatList
        data={types}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.typeTile,
              selectedType?.id === item.id && styles.typeTileSelected,
            ]}
            onPress={() => setSelectedType(item)}
          >
            <Text style={styles.typeTileText}>{item.name}</Text>
          </Pressable>
        )}
      />

      {selectedType && (
        <View style={styles.form}>
          <Text style={styles.selected}>
            {t("maintenance.selected", { type: selectedType.name })}
          </Text>

          <Text style={styles.label}>{t("fillUp.odometer")}</Text>
          <TextInput
            style={styles.input}
            value={odometer}
            onChangeText={setOdometer}
            keyboardType="number-pad"
          />

          <Text style={styles.label}>
            {t("maintenance.cost")} ({t("common.optional")})
          </Text>
          <TextInput
            style={styles.input}
            value={cost}
            onChangeText={setCost}
            keyboardType="decimal-pad"
            placeholder="$0.00"
          />

          <Pressable
            style={styles.saveButton}
            onPress={() => {
              // TODO: persist to maintenance_logs, then navigation.goBack()
              navigation.goBack();
            }}
          >
            <Text style={styles.saveButtonText}>{t("maintenance.saveButton")}</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 17, fontWeight: "500" },
  close: { fontSize: 22, color: "#888" },
  subtitle: { fontSize: 13, color: "#888", marginBottom: 12 },
  gridRow: { gap: 8, marginBottom: 8 },
  typeTile: {
    flex: 1,
    backgroundColor: "#F1EFE8",
    borderRadius: 8,
    padding: 12,
  },
  typeTileSelected: { backgroundColor: "#E1F5EE" },
  typeTileText: { fontSize: 13 },
  form: { marginTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: "#eee", paddingTop: 12 },
  selected: { fontSize: 12, color: "#888", marginBottom: 8 },
  label: { fontSize: 12, color: "#888", marginBottom: 4 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 15,
  },
  saveButton: {
    backgroundColor: "#111",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontWeight: "500" },
});
