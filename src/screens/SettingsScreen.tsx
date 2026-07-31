import React from "react";
import { Text, View, StyleSheet, Pressable, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { useVehicle } from "@/context/VehicleContext";
import { getVehicleDisplayName } from "@/db/client";
import type { RootStackParamList } from "@/navigation/RootNavigator";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { vehicles } = useVehicle();
  const navigation = useNavigation<Nav>();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.sectionLabel}>{t("settings.vehicles")}</Text>
      <View style={styles.card}>
        <FlatList
          data={vehicles}
          keyExtractor={(v) => v.id}
          renderItem={({ item }) => (
            <Pressable
              style={styles.row}
              onPress={() =>
                navigation.navigate("AddEditVehicle", { vehicleId: item.id })
              }
            >
              <Text>{getVehicleDisplayName(item)}</Text>
            </Pressable>
          )}
        />
        <Pressable
          style={styles.row}
          onPress={() => navigation.navigate("AddEditVehicle", {})}
        >
          <Text style={styles.link}>+ {t("settings.addVehicle")}</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionLabel}>{t("settings.data")}</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <Text>{t("settings.exportCsv")}</Text>
        </View>
        <View style={styles.row}>
          <Text>{t("settings.vehicleData")}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  sectionLabel: { fontSize: 12, color: "#888", marginTop: 16, marginBottom: 6 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#ddd",
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  link: { color: "#185FA5" },
});
