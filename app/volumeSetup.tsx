import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Button,
  NativeSyntheticEvent,
  StyleSheet,
  TextInput,
  TextInputSubmitEditingEventData,
} from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  CHAR_UUID_VOLUME,
  CHAR_UUID_VOLUME_READ,
  SERVICE_UUID,
} from "@/constants/BLEUUID";
import { BluetoothContext } from "@/context/BluetoothContext";
import useReadDeviceCharacteristic from "@/hooks/useReadDeviceCharacteristic";
import { useRouter } from "expo-router";

const MIN = 10;
const MAX = 1000;

type UploadingType = {
  loading: boolean;
  failed: boolean;
};

export default function VolumeSetup() {
  const router = useRouter();
  const { connected, device } = useContext(BluetoothContext);
  const readedVolumeValue = useReadDeviceCharacteristic(CHAR_UUID_VOLUME_READ);
  const [minValue, setMinValue] = useState(MIN);
  const [maxValue, setMaxValue] = useState(MAX);
  const [updateInfo, setUpdateInfo] = useState<UploadingType>({
    loading: false,
    failed: false,
  });
  console.log("VOL?: ", readedVolumeValue);
  const onSubmitMinValue = (
    e: NativeSyntheticEvent<TextInputSubmitEditingEventData>,
  ) => {
    let val = Math.floor(Number(e.nativeEvent.text));
    if (val < MIN) val = MIN;
    if (val > maxValue) val = maxValue - 1;
    setMinValue(val);
  };

  const onSubmitMaxValue = (
    e: NativeSyntheticEvent<TextInputSubmitEditingEventData>,
  ) => {
    let val = Math.floor(Number(e.nativeEvent.text));
    if (val > MAX) val = MAX;
    if (val < minValue) val = minValue + 1;
    setMaxValue(val);
  };

  const uploadConfiguration = () => {
    console.log(minValue, maxValue);
    setUpdateInfo({ loading: true, failed: false });
    device
      ?.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        CHAR_UUID_VOLUME,
        btoa(`${minValue} ${maxValue}`),
      )
      .then(() => {
        console.log("Configuración de volume cargada correctamente");
        setUpdateInfo({ loading: false, failed: false });
      })
      .catch((error) => {
        console.error("Error al cargar configuración de volumen:", error);
        setUpdateInfo({ loading: false, failed: true });
      });
  };

  return (
    <ThemedView style={styles.container}>
      {connected ? (
        <ThemedView style={{ gap: 10 }}>
          <ThemedText style={{ textAlign: "center" }}>
            Configurar el rango de movimiento que define los valores mínimos y
            máximos de sonido
          </ThemedText>
          <ThemedText style={{ textAlign: "center" }}>
            El valor mostrado es el valor puro capturado por el dispositivo,
            configura la banda inferior y la banda superior considerando la
            banda inferiór como `sin volumen` y la superior como el máximo
            volumen
          </ThemedText>
          <ThemedView style={styles.innerContainer}>
            <ThemedText>Valor Actual leído del dispositivo</ThemedText>
            <ThemedText>{readedVolumeValue ?? "-"}</ThemedText>
            <ThemedText>Banda inferior (no volume)</ThemedText>
            <ThemedView
              style={{
                width: 200,
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
              }}
            >
              <TextInput
                style={styles.inputStyle}
                defaultValue={String(minValue)}
                onSubmitEditing={onSubmitMinValue}
                editable={!updateInfo.loading}
                keyboardType="number-pad"
              />
            </ThemedView>
            <ThemedText>Banda superior (max. volume)</ThemedText>
            <ThemedView
              style={{
                width: 200,
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
              }}
            >
              <TextInput
                style={styles.inputStyle}
                defaultValue={String(maxValue)}
                onSubmitEditing={onSubmitMaxValue}
                editable={!updateInfo.loading}
                keyboardType="number-pad"
              />
            </ThemedView>
          </ThemedView>
          {updateInfo.loading ? (
            <ActivityIndicator />
          ) : (
            <Button
              title="Cargar configuración en dispositivo"
              onPress={uploadConfiguration}
            />
          )}
        </ThemedView>
      ) : (
        <>
          <ThemedText>Conexión Perdida</ThemedText>
          <Button title="Volver" onPress={() => router.back()} />
        </>
      )}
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
  inputStyle: {
    flex: 1,
    backgroundColor: "lightgray",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "white",
    textAlign: "center",
  },
});
