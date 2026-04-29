import {
  READ_CHARACTERISTICS,
  SERVICE_UUID,
  WRITE_CHARACTERISTICS,
} from "@/constants/BLEUUID";
import React, { createContext, ReactElement, useEffect, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import { BleManager, Device } from "react-native-ble-plx";

const DEVICE_BLUETOOTH_NAME = "Hand Music Proto";

type ContextType = {
  connected: boolean;
  device: Device | null;
  scanAndConnect: () => Promise<void>;
  writeCharacteristic: (key: any, value: any) => Promise<void>;
  readCharacteristic: (key: any) => Promise<string | undefined>;
};

export const BluetoothContext = createContext<ContextType>({
  connected: false,
  device: null,
  scanAndConnect: () => new Promise(() => {}),
  writeCharacteristic: () => new Promise(() => {}),
  readCharacteristic: () => new Promise(() => {}),
});

type props = {
  children: ReactElement[];
};

export const BluetoothProvider = ({ children }: props) => {
  const [bleManager] = useState(new BleManager());
  const [device, setDevice] = useState<Device | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    return () => {
      bleManager.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS === "android" && Platform.Version >= 31) {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
    }
  };

  const scanAndConnect = async () => {
    await requestPermissions();
    console.log("Starting scan...");
    bleManager.startDeviceScan(null, null, async (error, scannedDevice) => {
      if (error) return console.error(error);
      console.log(scannedDevice?.name);
      if (scannedDevice?.name?.includes(DEVICE_BLUETOOTH_NAME)) {
        bleManager.stopDeviceScan();

        try {
          const connectedDevice = await scannedDevice.connect();
          await connectedDevice.requestMTU(185);
          await connectedDevice.discoverAllServicesAndCharacteristics();
          setDevice(connectedDevice);
          setConnected(true);
        } catch (err) {
          console.error("Connection error:", err);
        }
      }
    });
  };

  const writeCharacteristic = async (key: string, value: string) => {
    if (!device) return;
    const charUUID: string = WRITE_CHARACTERISTICS[key];
    if (!charUUID) return;

    await device.writeCharacteristicWithResponseForService(
      SERVICE_UUID,
      charUUID,
      Buffer.from(value, "utf-8").toString("base64"),
    );
  };

  const readCharacteristic = async (key: string) => {
    if (!device) return;
    const charUUID = READ_CHARACTERISTICS[key];
    if (!charUUID) return;

    const characteristic = await device.readCharacteristicForService(
      SERVICE_UUID,
      charUUID,
    );
    return Buffer.from(characteristic.value || "", "base64").toString("utf-8");
  };

  return (
    <BluetoothContext.Provider
      value={{
        connected,
        device,
        scanAndConnect,
        writeCharacteristic,
        readCharacteristic,
      }}
    >
      {children}
    </BluetoothContext.Provider>
  );
};
