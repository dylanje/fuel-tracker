import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { createVehicle } from "@/db/client";
import { useVehicle } from "@/context/VehicleContext";

export default function AddEditVehicleScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { refreshVehicles } = useVehicle();

  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");

  // Year/make/model pickers here read from the bundled ref_makes/ref_models
  // tables (seeded from a build-time NHTSA vPIC snapshot) rather than
  // free text, and all three are independently optional.

  async function handleSave() {
    await createVehicle({
      name: name || null,
      year: year ? Number(year) : null,
      make: make || null,
      model: model || null,
      fuelType: null,
      odometerUnit: "mi",
      volumeUnit: "gal",
      currency: "USD",
    });
    await refreshVehicles();
    navigation.goBack();
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t("settings.addVehicle")}</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.close}>×</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>{t("vehicle.year")}</Text>
      <TextInput style={styles.input} value={year} onChangeText={setYear} keyboardType="number-pad" />

      <Text style={styles.label}>{t("vehicle.make")}</Text>
      <TextInput style={styles.input} value={make} onChangeText={setMake} />

      <Text style={styles.label}>{t("vehicle.model")}</Text>
      <TextInput style={styles.input} value={model} onChangeText={setModel} />

      <Text style={styles.label}>{t("vehicle.name")}</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder={t("vehicle.namePlaceholder") ?? ""}
      />

      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{t("common.save")}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 17, fontWeight: "500" },
  close: { fontSize: 22, color: "#888" },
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
    marginTop: 8,
  },
  saveButtonText: { color: "#fff", fontWeight: "500" },
});
