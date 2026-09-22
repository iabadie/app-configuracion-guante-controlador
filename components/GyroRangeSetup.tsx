import { useContext, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Button, StyleSheet, TextInput } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { SERVICE_UUID } from "@/constants/BLEUUID";
import { BluetoothContext } from "@/context/BluetoothContext";
import useReadDeviceCharacteristic from "@/hooks/useReadDeviceCharacteristic";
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
  const { connected, device } = useContext(BluetoothContext);
  const rangeValue = useReadDeviceCharacteristic(rangeReadUUID);
  const liveValue = useReadDeviceCharacteristic(liveReadUUID);
  const [minValue, setMinValue] = useState(defaultMin);
  const [maxValue, setMaxValue] = useState(defaultMax);
  const [minText, setMinText] = useState(String(defaultMin));
  const [maxText, setMaxText] = useState(String(defaultMax));
  const [updateInfo, setUpdateInfo] = useState<UploadingType>({ loading: false, failed: false });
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
        <Button title="Volver" onPress={() => router.back()} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={{ gap: 10 }}>
        <ThemedText style={{ textAlign: "center" }}>{description}</ThemedText>
        <ThemedView style={styles.innerContainer}>
          <ThemedText>Ángulo actual leído del dispositivo</ThemedText>
          <ThemedText>{liveValue ? `${liveValue}°` : "-"}</ThemedText>
          <ThemedText>Banda inferior (en grados)</ThemedText>
          <ThemedView style={styles.inputRow}>
            <TextInput
              style={styles.inputStyle}
              value={minText}
              onChangeText={setMinText}
              onSubmitEditing={(e) => commitMinValue(e.nativeEvent.text)}
              onBlur={() => commitMinValue(minText)}
              editable={!updateInfo.loading}
              keyboardType="numbers-and-punctuation"
            />
          </ThemedView>
          <ThemedText>Banda superior (en grados)</ThemedText>
          <ThemedView style={styles.inputRow}>
            <TextInput
              style={styles.inputStyle}
              value={maxText}
              onChangeText={setMaxText}
              onSubmitEditing={(e) => commitMaxValue(e.nativeEvent.text)}
              onBlur={() => commitMaxValue(maxText)}
              editable={!updateInfo.loading}
              keyboardType="numbers-and-punctuation"
            />
          </ThemedView>
        </ThemedView>
        {updateInfo.loading ? (
          <ActivityIndicator />
        ) : (
          <Button title="Cargar configuración en dispositivo" onPress={uploadConfiguration} />
        )}
        {updateInfo.failed && <ThemedText>Error al cargar la configuración</ThemedText>}
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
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
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    gap: 16,
  },
  inputRow: {
    width: 200,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  inputStyle: {
    flex: 1,
    backgroundColor: "lightgray",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "white",
    textAlign: "center",
  },
});
