import { SERVICE_UUID } from "@/constants/BLEUUID";
import { BluetoothContext } from "@/context/BluetoothContext";
import { useContext, useEffect, useState } from "react";
import { BleError, Characteristic } from "react-native-ble-plx";

const useReadDeviceCharacteristic = (characteristicUUID: string) => {
  const { device, connected } = useContext(BluetoothContext);
  const [value, setValue] = useState("");

  const characteristicReader = (
    error: BleError | null,
    characteristic: Characteristic | null,
  ) => {
    if (!error) {
      if (characteristic?.value) {
        const decoded = atob(characteristic.value);
        setValue(decoded);
      }
    } else {
      console.error("Error reading characteristic:", error.message);
      console.error(error);
    }
  };

  useEffect(() => {
    if (connected && device) {
      console.log(
        "Setting up characteristic monitoring for:",
        characteristicUUID,
        device.name,
        device.id,
        connected,
      );
      const readingService = device.monitorCharacteristicForService(
        SERVICE_UUID,
        characteristicUUID,
        characteristicReader,
      );
      return () => readingService.remove();
    } else {
      setValue("");
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  return value;
};

export default useReadDeviceCharacteristic;
