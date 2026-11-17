import { useContext, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import AppButton from "@/components/AppButton";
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

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const OCTAVES = [1, 2, 3, 4, 5, 6, 7];
const NOTES = OCTAVES.flatMap((octave) => NOTE_NAMES.map((name) => `${name}${octave}`));

export default function ScalesSetup() {
  const router = useRouter();
  const { connected, device } = useContext(BluetoothContext);
  const readedScalesValue = useReadDeviceCharacteristic(CHAR_UUID_SCALES_READ);
  const [scale1, setScale1] = useState([1, 2, 3, 4, 5]);
  const [scale2, setScale2] = useState([1, 2, 3, 4, 5]);
  const [scale3, setScale3] = useState([1, 2, 3, 4, 5]);
  const [currentScale, setCurrentScale] = useState(0);
  const [currentScaleNote, setCurrentScaleNote] = useState(0);
  const [draftOctave, setDraftOctave] = useState(1);
  const [draftNote, setDraftNote] = useState(0);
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
    const current = [scale1, scale2, scale3][scale][index];
    setDraftOctave(Math.floor(current / NOTE_NAMES.length) + 1);
    setDraftNote(current % NOTE_NAMES.length);
    setModalVisible(true);
  };

  const selectNote = (index: number) => {
    const update = (prev: number[]) =>
      prev.map((note, i) => (i === currentScaleNote ? index : note));
    if (currentScale === 0) setScale1(update);
    else if (currentScale === 1) setScale2(update);
    else if (currentScale === 2) setScale3(update);
  };

  const draftIndex = (draftOctave - 1) * NOTE_NAMES.length + draftNote;

  const deviceScales = readedScalesValue
    ? [0, 5, 10].map((start) => readedScalesValue.split(" ").slice(start, start + 5))
    : null;

  if (!connected) {
    return (
      <ThemedView style={styles.lostContainer}>
        <ThemedText>Conexión Perdida</ThemedText>
        <AppButton title="Volver" onPress={() => router.back()} />
      </ThemedView>
    );
  }

  const renderScaleCard = (title: string, notes: number[], scale: number) => (
    <ThemedView lightColor="#F7FAFE" darkColor="#1E2733" style={styles.card}>
      <ThemedText style={styles.cardTitle}>{title}</ThemedText>
      <ThemedView lightColor="#F7FAFE" darkColor="#1E2733" style={styles.notesRow}>
        {notes.map((note, index) => (
          <TouchableOpacity
            key={`${title}-${index}`}
            style={styles.noteButton}
            activeOpacity={0.8}
            onPress={() => openSelectorModal(scale, index)}
          >
            <ThemedText style={styles.noteButtonText} numberOfLines={1} adjustsFontSizeToFit>
              {NOTES[note]}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ThemedView>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText style={styles.title}>Asigna las notas deseadas a cada escala</ThemedText>
        <ThemedText style={styles.subtitle}>
          Las escalas podrán alternarse en el dispositivo mediante el gesto de cambio de escalas
        </ThemedText>

        <ThemedView lightColor="#DCEBFA" darkColor="#1B2A3D" style={styles.deviceCard}>
          <ThemedText style={styles.cardTitle}>Valor actual leído del dispositivo</ThemedText>
          {deviceScales ? (
            <ThemedView lightColor="#DCEBFA" darkColor="#1B2A3D" style={styles.grid}>
              <ThemedView lightColor="#DCEBFA" darkColor="#1B2A3D" style={styles.gridRow}>
                <ThemedView lightColor="#DCEBFA" darkColor="#1B2A3D" style={styles.gridLabelCell} />
                {[1, 2, 3, 4, 5].map((n) => (
                  <ThemedView
                    key={`head-${n}`}
                    lightColor="#DCEBFA"
                    darkColor="#1B2A3D"
                    style={styles.gridCell}
                  >
                    <ThemedText style={styles.gridHeadText}>{`Nota ${n}`}</ThemedText>
                  </ThemedView>
                ))}
              </ThemedView>
              {deviceScales.map((row, rowIndex) => (
                <ThemedView
                  key={`device-${rowIndex}`}
                  lightColor="#DCEBFA"
                  darkColor="#1B2A3D"
                  style={styles.gridRow}
                >
                  <ThemedView
                    lightColor="#DCEBFA"
                    darkColor="#1B2A3D"
                    style={styles.gridLabelCell}
                  >
                    <ThemedText style={styles.gridHeadText}>{`Escala ${rowIndex + 1}`}</ThemedText>
                  </ThemedView>
                  {row.map((item, colIndex) => (
                    <ThemedView
                      key={`device-${rowIndex}-${colIndex}`}
                      lightColor="#DCEBFA"
                      darkColor="#1B2A3D"
                      style={styles.gridCell}
                    >
                      <ThemedView
                        lightColor="#F7FAFE"
                        darkColor="#263447"
                        style={styles.gridNote}
                      >
                        <ThemedText style={styles.gridNoteText}>{NOTES[Number(item)]}</ThemedText>
                      </ThemedView>
                    </ThemedView>
                  ))}
                </ThemedView>
              ))}
            </ThemedView>
          ) : (
            <ThemedText style={styles.deviceRow}>-</ThemedText>
          )}
        </ThemedView>

        <ThemedText style={styles.sectionTitle}>Valores a configurar</ThemedText>
        {renderScaleCard("Escala 1", scale1, 0)}
        {renderScaleCard("Escala 2", scale2, 1)}
        {renderScaleCard("Escala 3", scale3, 2)}
      </ScrollView>

      <ThemedView style={styles.footer}>
        {updateInfo.loading ? (
          <ActivityIndicator />
        ) : (
          <AppButton
            title="Cargar configuración en dispositivo"
            onPress={uploadConfiguration}
          />
        )}
        {updateInfo.failed && <ThemedText>Error al cargar la configuración</ThemedText>}
      </ThemedView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={styles.modalContainer}>
          <ThemedText style={styles.title}>Selecciona una nota</ThemedText>
          <ThemedView style={styles.previewBox}>
            <ThemedText style={styles.previewText}>{NOTES[draftIndex]}</ThemedText>
          </ThemedView>

          <ThemedText style={styles.pickerLabel}>Octava</ThemedText>
          <ThemedView style={styles.octaveRow}>
            {OCTAVES.map((octave) => (
              <TouchableOpacity
                key={`octave-${octave}`}
                style={[styles.octaveButton, octave === draftOctave && styles.optionSelected]}
                activeOpacity={0.8}
                onPress={() => setDraftOctave(octave)}
              >
                <ThemedText
                  style={[styles.optionText, octave === draftOctave && styles.optionTextSelected]}
                >
                  {octave}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ThemedView>

          <ThemedText style={styles.pickerLabel}>Nota</ThemedText>
          <ThemedView style={styles.pickerGrid}>
            {NOTE_NAMES.map((name, index) => (
              <TouchableOpacity
                key={`note-${name}`}
                style={[
                  styles.pickerNote,
                  name.includes("#") && styles.pickerSharp,
                  index === draftNote && styles.optionSelected,
                ]}
                activeOpacity={0.8}
                onPress={() => setDraftNote(index)}
              >
                <ThemedText
                  style={[styles.optionText, index === draftNote && styles.optionTextSelected]}
                >
                  {name}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ThemedView>

          <ThemedView style={styles.modalActions}>
            <AppButton
              title="Aceptar"
              onPress={() => {
                selectNote(draftIndex);
                setModalVisible(false);
              }}
            />
            <AppButton title="Cancelar" onPress={() => setModalVisible(false)} />
          </ThemedView>
        </ThemedView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  lostContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  scrollContent: {
    flexGrow: 1,
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  title: {
    textAlign: "center",
    fontSize: 20,
    fontWeight: "600",
  },
  subtitle: {
    textAlign: "center",
    opacity: 0.7,
  },
  sectionTitle: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 4,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: "#C9DCF1",
  },
  deviceCard: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
    alignItems: "center",
  },
  grid: {
    width: "100%",
    gap: 8,
  },
  gridRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  gridLabelCell: {
    width: 64,
    justifyContent: "center",
  },
  gridCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  gridHeadText: {
    fontSize: 12,
    fontWeight: "600",
    opacity: 0.7,
  },
  gridNote: {
    width: "100%",
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  gridNoteText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  cardTitle: {
    textAlign: "center",
    fontWeight: "600",
  },
  deviceRow: {
    textAlign: "center",
  },
  notesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  noteButton: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 64,
    borderRadius: 16,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  noteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  footer: {
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 48,
  },
  modalContainer: {
    flex: 1,
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 48,
  },
  previewBox: {
    width: 160,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: "#2196F3",
    alignItems: "center",
    justifyContent: "center",
  },
  previewText: {
    color: "#fff",
    fontSize: 36,
    lineHeight: 44,
    fontWeight: "bold",
  },
  pickerLabel: {
    fontWeight: "600",
    marginTop: 4,
  },
  octaveRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    width: "100%",
  },
  octaveButton: {
    flex: 1,
    maxWidth: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#D3E4F7",
    alignItems: "center",
    justifyContent: "center",
  },
  pickerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    width: "100%",
  },
  pickerNote: {
    width: "30%",
    height: 52,
    borderRadius: 14,
    backgroundColor: "#D3E4F7",
    alignItems: "center",
    justifyContent: "center",
  },
  pickerSharp: {
    backgroundColor: "#9DB8D6",
  },
  optionSelected: {
    backgroundColor: "#2196F3",
  },
  optionText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#11181C",
  },
  optionTextSelected: {
    color: "#fff",
  },
  modalActions: {
    marginTop: "auto",
    gap: 12,
    alignItems: "center",
  },
});
