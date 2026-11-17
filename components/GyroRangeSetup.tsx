import { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
} from "react-native";

import AppButton from "@/components/AppButton";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { SERVICE_UUID } from "@/constants/BLEUUID";
import { BluetoothContext } from "@/context/BluetoothContext";
import useReadDeviceCharacteristic from "@/hooks/useReadDeviceCharacteristic";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useRouter } from "expo-router";

type UploadingType = {
  loading: boolean;
  failed: boolean;
};

type Props = {
  description: string;
  rangeWriteUUID: string;
  rangeReadUUID: string;
  liveReadUUID: string;
  bandLimit: number;
  defaultMin: number;
  defaultMax: number;
};

const NUMERIC_KEYBOARD = Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric";

export default function GyroRangeSetup({
  description,
  rangeWriteUUID,
  rangeReadUUID,
  liveReadUUID,
  bandLimit,
  defaultMin,
  defaultMax,
}: Props) {
  const router = useRouter();
  const backgroundColor = useThemeColor({}, "background");
  const { connected, device } = useContext(BluetoothContext);
  const rangeValue = useReadDeviceCharacteristic(rangeReadUUID);
  const liveValue = useReadDeviceCharacteristic(liveReadUUID);
  const [minValue, setMinValue] = useState(defaultMin);
  const [maxValue, setMaxValue] = useState(defaultMax);
  const [minText, setMinText] = useState(String(defaultMin));
  const [maxText, setMaxText] = useState(String(defaultMax));
  const [updateInfo, setUpdateInfo] = useState<UploadingType>({ loading: false, failed: false });
  const [focusedField, setFocusedField] = useState<"min" | "max" | null>(null);
  const syncedFromDevice = useRef(false);

  useEffect(() => {
    if (syncedFromDevice.current || !rangeValue) return;
    const [min, max] = rangeValue.split(" ").map(Number);
    if (!Number.isNaN(min) && !Number.isNaN(max)) {
      setMinValue(min);
      setMaxValue(max);
      setMinText(String(min));
      setMaxText(String(max));
      syncedFromDevice.current = true;
    }
  }, [rangeValue]);

  const commitMinValue = (text: string) => {
    let val = Number(text);
    if (Number.isNaN(val)) val = minValue;
    if (val < -bandLimit) val = -bandLimit;
    if (val > maxValue) val = maxValue;
    setMinValue(val);
    setMinText(String(val));
  };

  const commitMaxValue = (text: string) => {
    let val = Number(text);
    if (Number.isNaN(val)) val = maxValue;
    if (val > bandLimit) val = bandLimit;
    if (val < minValue) val = minValue;
    setMaxValue(val);
    setMaxText(String(val));
  };

  const uploadConfiguration = () => {
    setUpdateInfo({ loading: true, failed: false });
    device
      ?.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        rangeWriteUUID,
        btoa(`${minValue} ${maxValue}`),
      )
      .then(() => {
        setUpdateInfo({ loading: false, failed: false });
      })
      .catch((error) => {
        console.error("Error al cargar configuración de rango:", error);
        setUpdateInfo({ loading: false, failed: true });
      });
  };

  if (!connected) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Conexión Perdida</ThemedText>
        <AppButton title="Volver" onPress={() => router.back()} />
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor }]} behavior="padding">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <ThemedView style={{ gap: 10 }}>
          <ThemedText style={{ textAlign: "center" }}>{description}</ThemedText>
          <ThemedView style={styles.innerContainer}>
            <ThemedText style={styles.liveLabel}>Ángulo actual leído del dispositivo</ThemedText>
            <ThemedView style={styles.liveValueBox}>
              <ThemedText style={styles.liveValueText} numberOfLines={1} adjustsFontSizeToFit>
                {liveValue ? `${liveValue}°` : "-"}
              </ThemedText>
            </ThemedView>
            <ThemedView style={styles.bandsRow}>
              <ThemedView style={styles.bandColumn}>
                <ThemedText style={styles.bandLabel}>{"Banda inferior\n(en grados)"}</ThemedText>
                <TextInput
                  style={[
                    styles.inputStyle,
                    focusedField === "min" && styles.inputFocused,
                    updateInfo.loading && styles.inputDisabled,
                  ]}
                  value={minText}
                  onChangeText={setMinText}
                  onFocus={() => setFocusedField("min")}
                  onSubmitEditing={(e) => commitMinValue(e.nativeEvent.text)}
                  onBlur={() => {
                    setFocusedField(null);
                    commitMinValue(minText);
                  }}
                  selectTextOnFocus
                  editable={!updateInfo.loading}
                  keyboardType={NUMERIC_KEYBOARD}
                />
              </ThemedView>
              <ThemedView style={styles.bandColumn}>
                <ThemedText style={styles.bandLabel}>{"Banda superior\n(en grados)"}</ThemedText>
                <TextInput
                  style={[
                    styles.inputStyle,
                    focusedField === "max" && styles.inputFocused,
                    updateInfo.loading && styles.inputDisabled,
                  ]}
                  value={maxText}
                  onChangeText={setMaxText}
                  onFocus={() => setFocusedField("max")}
                  onSubmitEditing={(e) => commitMaxValue(e.nativeEvent.text)}
                  onBlur={() => {
                    setFocusedField(null);
                    commitMaxValue(maxText);
                  }}
                  selectTextOnFocus
                  editable={!updateInfo.loading}
                  keyboardType={NUMERIC_KEYBOARD}
                />
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ScrollView>
      <ThemedView style={styles.footer}>
      {updateInfo.loading ? (
        <ActivityIndicator />
      ) : (
        <AppButton title="Cargar configuración en dispositivo" onPress={uploadConfiguration} />
      )}
      {updateInfo.failed && <ThemedText>Error al cargar la configuración</ThemedText>}
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  footer: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 48,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 24,
  },
  container: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 80,
  },
  innerContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    gap: 16,
  },
  liveLabel: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },
  liveValueBox: {
    width: 200,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
  },
  liveValueText: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: "bold",
    color: "#fff",
  },
  bandsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 16,
    width: "100%",
  },
  bandColumn: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  bandLabel: {
    textAlign: "center",
  },
  inputStyle: {
    width: "100%",
    minHeight: 40,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: "#D3E4F7",
    color: "#11181C",
    fontSize: 22,
    fontWeight: "600",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#A9CBEE",
    textAlign: "center",
  },
  inputFocused: {
    borderColor: "#2196F3",
  },
  inputDisabled: {
    opacity: 0.5,
  },
});
