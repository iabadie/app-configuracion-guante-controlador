import GyroRangeSetup from "@/components/GyroRangeSetup";
import {
  CHAR_UUID_EXPRESSION_LIVE_READ,
  CHAR_UUID_EXPRESSION_RANGE_READ,
  CHAR_UUID_EXPRESSION_RANGE_WRITE,
} from "@/constants/BLEUUID";

export default function ExpressionSetup() {
  return (
    <GyroRangeSetup
      description="Configurá el rango de inclinación (eje Y) que define los valores mínimo y máximo usados para la expresividad"
      rangeWriteUUID={CHAR_UUID_EXPRESSION_RANGE_WRITE}
      rangeReadUUID={CHAR_UUID_EXPRESSION_RANGE_READ}
      liveReadUUID={CHAR_UUID_EXPRESSION_LIVE_READ}
      bandLimit={90}
      defaultMin={-15}
      defaultMax={20}
    />
  );
}
