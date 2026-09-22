import { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Button,
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import {
  CHAR_UUID_SCALES_READ,
  CHAR_UUID_SCALES_WRITE,
  SERVICE_UUID,
} from "@/constants/BLEUUID";
import { BluetoothContext } from "@/context/BluetoothContext";
import useReadDeviceCharacteristic from "@/hooks/useReadDeviceCharacteristic";
import { useRouter } from "expo-router";

type UploadingType = {
  loading: boolean;
  failed: boolean;
};

const NOTES = [
  "C1",
  "C#1",
  "D1",
  "D#1",
  "E1",
  "F1",
  "F#1",
  "G1",
  "G#1",
  "A1",
  "A#1",
  "B1",
  "C2",
  "C#2",
  "D2",
  "D#2",
  "E2",
  "F2",
  "F#2",
  "G2",
  "G#2",
  "A2",
  "A#2",
  "B2",
  "C3",
  "C#3",
  "D3",
  "D#3",
  "E3",
  "F3",
  "F#3",
  "G3",
  "G#3",
  "A3",
  "A#3",
  "B3",
  "C4",
  "C#4",
  "D4",
  "D#4",
  "E4",
  "F4",
  "F#4",
  "G4",
  "G#4",
  "A4",
  "A#4",
  "B4",
  "C5",
  "C#5",
  "D5",
  "D#5",
  "E5",
  "F5",
  "F#5",
  "G5",
  "G#5",
  "A5",
  "A#5",
  "B5",
  "C6",
  "C#6",
  "D6",
  "D#6",
  "E6",
  "F6",
  "F#6",
  "G6",
  "G#6",
  "A6",
  "A#6",
  "B6",
  "C7",
  "C#7",
  "D7",
  "D#7",
  "E7",
  "F7",
  "F#7",
  "G7",
  "G#7",
  "A7",
  "A#7",
  "B7",
];

export default function ScalesSetup() {
  const router = useRouter();
  const { connected, device } = useContext(BluetoothContext);
  const readedScalesValue = useReadDeviceCharacteristic(CHAR_UUID_SCALES_READ);
  const [scale1, setScale1] = useState([1, 2, 3, 4, 5]);
  const [scale2, setScale2] = useState([1, 2, 3, 4, 5]);
  const [scale3, setScale3] = useState([1, 2, 3, 4, 5]);
  const [currentScale, setCurrentScale] = useState(0);
  const [currentScaleNote, setCurrentScaleNote] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<UploadingType>({
    loading: false,
    failed: false,
  });
  const syncedFromDevice = useRef(false);

  useEffect(() => {
    if (syncedFromDevice.current || !readedScalesValue) return;
    const notes = readedScalesValue.split(" ").map(Number);
    if (notes.length < 15 || notes.some(Number.isNaN)) return;
    setScale1(notes.slice(0, 5));
    setScale2(notes.slice(5, 10));
    setScale3(notes.slice(10, 15));
    syncedFromDevice.current = true;
  }, [readedScalesValue]);

  const uploadConfiguration = () => {
    console.log(scale1);
    console.log(scale2);
    console.log(scale3);
    let val = "";
    scale1
      .concat(scale2)
      .concat(scale3)
      .forEach((note) => (val += " " + String(note)));
    val.trimStart();
    console.log("RES: ", val);
    setUpdateInfo({ loading: true, failed: false });
    device
      ?.writeCharacteristicWithResponseForService(
        SERVICE_UUID,
        CHAR_UUID_SCALES_WRITE,
        btoa(val),
      )
      .then(() => {
        console.log("Configuración de escalas cargada correctamente");
        setUpdateInfo({ loading: false, failed: false });
      })
      .catch((error) => {
        console.error("Error al cargar configuración de escalas:", error);
        setUpdateInfo({ loading: false, failed: true });
      });
  };

  const openSelectorModal = (scale: number, index: number) => {
    setCurrentScale(scale);
    setCurrentScaleNote(index);
    setModalVisible(true);
  };

  const ScaleNoteSelector = ({
    value,
    scale,
    index,
  }: {
    value: string;
    scale: number;
    index: number;
  }) => {
    return (
      <TouchableOpacity onPress={() => openSelectorModal(scale, index)}>
        <ThemedView style={styles.square}>
          <ThemedText>{value}</ThemedText>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  const selectNote = (_item: string, index: number) => {
    if (currentScale === 0) {
      setScale1((prev) => prev.map((note, i) => (i === currentScaleNote ? index : note)));
    } else if (currentScale === 1) {
      setScale2((prev) => prev.map((note, i) => (i === currentScaleNote ? index : note)));
    } else if (currentScale === 2) {
      setScale3((prev) => prev.map((note, i) => (i === currentScaleNote ? index : note)));
    }
  };
  if (!connected) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Conexión Perdida</ThemedText>
        <Button title="Volver" onPress={() => router.back()} />
      </ThemedView>
    );
  }
  console.log(readedScalesValue);
  return (
    <ThemedView style={styles.container}>
      <ThemedText style={{ textAlign: "center" }}>
        Asigna las notas deseadas a cada escala
      </ThemedText>
      <ThemedText style={{ textAlign: "center" }}>
        Las escalas podrán alternarse en el dispositivo mediante el gesto de
        cambio de escalas
      </ThemedText>
      <ThemedView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ThemedText>Valor Actual leído del dispositivo</ThemedText>
        {/* <ThemedText>{readedScalesValue ?? "-"}</ThemedText> */}
        {readedScalesValue ? (
          <ThemedView
            style={{ flexDirection: "column", gap: 5, alignItems: "center" }}
          >
            <ThemedView style={styles.scaleNoteContainer}>
              {readedScalesValue
                .split(" ")
                .slice(0, 5)
                .map((item, index) => (
                  <ThemedText
                    key={item + index}
                  >{`[${NOTES[Number(item)]}] `}</ThemedText>
                ))}
            </ThemedView>
            <ThemedView style={styles.scaleNoteContainer}>
              {readedScalesValue
                .split(" ")
                .slice(5, 10)
                .map((item, index) => (
                  <ThemedText
                    key={item + index}
                  >{`[${NOTES[Number(item)]}] `}</ThemedText>
                ))}
            </ThemedView>
            <ThemedView style={styles.scaleNoteContainer}>
              {readedScalesValue
                .split(" ")
                .slice(10, 15)
                .map((item, index) => (
                  <ThemedText
                    key={item + index}
                  >{`[${NOTES[Number(item)]}] `}</ThemedText>
                ))}
            </ThemedView>
          </ThemedView>
        ) : (
          <ThemedText>-</ThemedText>
        )}

        <ThemedText style={{ textAlign: "center" }}>
          Valores a configurar:
        </ThemedText>
        <ThemedText style={{ textAlign: "center" }}>Escala 1</ThemedText>
        <ThemedView style={styles.scaleNoteContainer}>
          {scale1.map((item, index) => (
            <ScaleNoteSelector
              key={`scale1-${index}`}
              value={NOTES[item]}
              index={index}
              scale={0}
            />
          ))}
        </ThemedView>
        <ThemedText style={{ textAlign: "center" }}>Escala 2</ThemedText>
        <ThemedView style={styles.scaleNoteContainer}>
          {scale2.map((item, index) => (
            <ScaleNoteSelector
              key={`scale2-${index}`}
              value={NOTES[item]}
              index={index}
              scale={1}
            />
          ))}
        </ThemedView>
        <ThemedText style={{ textAlign: "center" }}>Escala 3</ThemedText>
        <ThemedView style={styles.scaleNoteContainer}>
          {scale3.map((item, index) => (
            <ScaleNoteSelector
              key={`scale3-${index}`}
              value={NOTES[item]}
              index={index}
              scale={2}
            />
          ))}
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
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={styles.container}>
          <FlatList
            style={{ width: "100%" }}
            data={NOTES}
            numColumns={5}
            contentContainerStyle={{ alignItems: "center", gap: 5 }}
            columnWrapperStyle={{ gap: 5 }}
            keyExtractor={(item) => item}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                onPress={() => {
                  selectNote(item, index);
                  setModalVisible(false);
                }}
              >
                <ThemedView
                  style={{
                    alignItems: "center",
                    height: 60,
                    width: 60,
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "lightgray",
                    overflow: "visible",
                  }}
                >
                  <ThemedText style={{ fontSize: 20, fontWeight: "bold" }}>
                    {item}
                  </ThemedText>
                </ThemedView>
              </TouchableOpacity>
            )}
          />
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 80,
  },
  scaleNoteContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  square: {
    height: 60,
    width: 60,
    backgroundColor: "green",
    borderRadius: 5,
    borderColor: "black",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
