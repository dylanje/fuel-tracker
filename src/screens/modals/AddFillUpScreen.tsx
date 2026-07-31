import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useVehicle } from "@/context/VehicleContext";
import { createFillUp, projectNextOdometer } from "@/db/client";

// Camera permission is requested contextually, only when this screen opens
// — never on app launch — and we never re-prompt after a denial. See the
// planning notes: camera granted -> capture + OCR prefill; denied/skipped
// -> straight to manual entry, both converging on this same confirm form.
type Stage = "checking" | "camera" | "form";

export default function AddFillUpScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { selectedVehicle } = useVehicle();
  const [permission, requestPermission] = useCameraPermissions();
  const [stage, setStage] = useState<Stage>("checking");

  const [odometer, setOdometer] = useState("");
  const [volume, setVolume] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [isFullTank, setIsFullTank] = useState(true);
  const [stationName, setStationName] = useState("");

  useEffect(() => {
    (async () => {
      if (!permission) return; // still loading permission state
      if (permission.granted) {
        setStage("camera");
        return;
      }
      if (permission.canAskAgain) {
        const result = await requestPermission();
        setStage(result.granted ? "camera" : "form");
      } else {
        // Previously denied — go straight to manual entry, no re-prompt.
        setStage("form");
      }
    })();
  }, [permission]);

  useEffect(() => {
    if (!selectedVehicle) return;
    projectNextOdometer(selectedVehicle.id).then((projected) => {
      if (projected !== null) setOdometer(String(projected));
    });
  }, [selectedVehicle]);

  const priceLabel =
    volume && totalCost && Number(volume) > 0
      ? (Number(totalCost) / Number(volume)).toFixed(2)
      : null;

  async function handleSave() {
    if (!selectedVehicle) return;
    await createFillUp({
      vehicleId: selectedVehicle.id,
      date: Date.now(),
      odometer: Number(odometer),
      volume: Number(volume),
      totalCost: Number(totalCost),
      isFullTank,
      stationName: stationName || null,
      notes: null,
      photoUri: null,
    });
    navigation.goBack();
  }

  if (stage === "checking") {
    return (
      <SafeAreaView style={styles.container}>
        <Text>…</Text>
      </SafeAreaView>
    );
  }

  if (stage === "camera") {
    return (
      <SafeAreaView style={styles.container}>
        <CameraView style={styles.camera}>
          <View style={styles.cameraOverlay}>
            <Pressable
              style={styles.captureButton}
              onPress={() => {
                // TODO: capture frame, run on-device OCR, prefill fields
                // below, then setStage("form").
                setStage("form");
              }}
            />
            <Pressable onPress={() => setStage("form")}>
              <Text style={styles.manualLink}>{t("fillUp.enterManually")}</Text>
            </Pressable>
          </View>
        </CameraView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{t("fillUp.addTitle")}</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.close}>×</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>{t("fillUp.odometer")}</Text>
      <TextInput
        style={styles.input}
        value={odometer}
        onChangeText={setOdometer}
        keyboardType="number-pad"
      />

      <Text style={styles.label}>{t("fillUp.volume")}</Text>
      <TextInput
        style={styles.input}
        value={volume}
        onChangeText={setVolume}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>{t("fillUp.totalCost")}</Text>
      <TextInput
        style={styles.input}
        value={totalCost}
        onChangeText={setTotalCost}
        keyboardType="decimal-pad"
      />

      {priceLabel && (
        <Text style={styles.priceHint}>
          {t("fillUp.pricePerUnit", { price: `$${priceLabel}` })}
        </Text>
      )}

      <View style={styles.switchRow}>
        <Text>{t("fillUp.fullTank")}</Text>
        <Switch value={isFullTank} onValueChange={setIsFullTank} />
      </View>

      <Text style={styles.label}>
        {t("fillUp.station")} ({t("common.optional")})
      </Text>
      <TextInput
        style={styles.input}
        value={stationName}
        onChangeText={setStationName}
      />

      <Pressable style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{t("fillUp.saveButton")}</Text>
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
  priceHint: { fontSize: 12, color: "#666", marginTop: -6, marginBottom: 12 },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#eee",
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: "#111",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: { color: "#fff", fontWeight: "500" },
  camera: { flex: 1 },
  cameraOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 40,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#fff",
    borderWidth: 4,
    borderColor: "#ddd",
    marginBottom: 16,
  },
  manualLink: { color: "#fff", fontSize: 14 },
});
