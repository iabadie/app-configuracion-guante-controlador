import GyroRangeSetup from "@/components/GyroRangeSetup";
import {
  CHAR_UUID_NOTE_LIVE_READ,
  CHAR_UUID_NOTE_RANGE_READ,
  CHAR_UUID_NOTE_RANGE_WRITE,
} from "@/constants/BLEUUID";

export default function NoteSetup() {
  return (
    <GyroRangeSetup
      description="Configurá el rango de rotación (eje X) que define los valores mínimo y máximo usados para detectar la nota dentro de la escala"
      rangeWriteUUID={CHAR_UUID_NOTE_RANGE_WRITE}
      rangeReadUUID={CHAR_UUID_NOTE_RANGE_READ}
      liveReadUUID={CHAR_UUID_NOTE_LIVE_READ}
      bandLimit={180}
      defaultMin={0}
      defaultMax={120}
    />
  );
}
