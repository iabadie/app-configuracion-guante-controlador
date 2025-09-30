import { useContext, useState } from 'react';
import { ActivityIndicator, Button, NativeSyntheticEvent, StyleSheet, TextInput, TextInputSubmitEditingEventData } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CHAR_UUID_DISTANCE, SERVICE_UUID } from '@/constants/BLEUUID';
import { BluetoothContext } from '@/context/BluetoothContext';
import useReadDeviceCharacteristic from '@/hooks/useReadDeviceCharacteristic';
import { useRouter } from 'expo-router';

const MIN = 10;

type UploadingType = {
  loading: boolean;
  failed: boolean;
}

export default function DistanceSetup() {
  const router = useRouter();
  const { connected, device } = useContext(BluetoothContext);
  const readedDistanceValue = useReadDeviceCharacteristic(CHAR_UUID_DISTANCE);
  const [distanceValue, setDistanceValue] = useState(MIN);
  const [updateInfo, setUpdateInfo] = useState<UploadingType>({ loading: false, failed: false });

  const onSubmitValue = (e: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => {
    let val = Number(e.nativeEvent.text);
    if (val < MIN) val = MIN;
    setDistanceValue(val);
  }

  const uploadConfiguration = () => {
    console.log(distanceValue);
    setUpdateInfo({ loading: true, failed: false });
    device?.writeCharacteristicWithResponseForService(SERVICE_UUID, CHAR_UUID_DISTANCE, btoa(`${distanceValue}`)).then(() => {
      console.log('Configuración de distancia cargada correctamente');
      setUpdateInfo({ loading: false, failed: false });
    }).catch((error) => {
      console.error('Error al cargar configuración de distancia:', error);
      setUpdateInfo({ loading: false, failed: true });
    });
  };

  return (
    <ThemedView style={styles.container}>
      {connected ? (
        <ThemedView style={styles.innerContainer}>
          <ThemedText>Valor Actual en dispositivo</ThemedText>
          <ThemedText>{readedDistanceValue ?? '-'} cm</ThemedText>
          <ThemedText>Distancia (en cm)</ThemedText>
          <TextInput defaultValue={String(distanceValue)} onSubmitEditing={onSubmitValue} editable={!updateInfo.loading}/>
          {updateInfo.loading ? (<ActivityIndicator />) : (<Button title='Cargar configuración en dispositivo' onPress={uploadConfiguration} />)}
        </ThemedView>
      ) : (
        <>
          <ThemedText>Conexión Perdida</ThemedText>
          <Button title='Volver' onPress={() => router.back()} />
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 16,
  }
});