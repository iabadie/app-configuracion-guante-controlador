import { useContext, useState } from 'react';
import { ActivityIndicator, Button, NativeSyntheticEvent, StyleSheet, TextInput, TextInputSubmitEditingEventData } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CHAR_UUID_ROTATION, SERVICE_UUID } from '@/constants/BLEUUID';
import { BluetoothContext } from '@/context/BluetoothContext';
import useReadDeviceCharacteristic from '@/hooks/useReadDeviceCharacteristic';
import { useRouter } from 'expo-router';

const MIN = -40;
const MAX = 40;

type UploadingType = {
  loading: boolean;
  failed: boolean;
}

export default function RotationSetup() {
  const router = useRouter();
  const { connected, device } = useContext(BluetoothContext);
  const rotationValue = useReadDeviceCharacteristic(CHAR_UUID_ROTATION);
  const [minValue, setMinValue] = useState(MIN);
  const [maxValue, setMaxValue] = useState(MAX);
  const [updateInfo, setUpdateInfo] = useState<UploadingType>({ loading: false, failed: false });

  const onSubmitMinValue = (e: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => {
    let val = Number(e.nativeEvent.text);
    if (val < MIN) val = MIN;
    if (val > maxValue) val = maxValue-1;
    setMinValue(val);
  }

  const onSubmitMaxValue = (e: NativeSyntheticEvent<TextInputSubmitEditingEventData>) => {
    let val = Number(e.nativeEvent.text);
    if (val > MAX) val = MAX;
    if (val < minValue) val = minValue+1;
    setMaxValue(val);
  }

  const uploadConfiguration = () => {
    console.log(minValue, maxValue);
    setUpdateInfo({ loading: true, failed: false });
    device?.writeCharacteristicWithResponseForService(SERVICE_UUID, CHAR_UUID_ROTATION, btoa(`${minValue} ${maxValue}`)).then(() => {
      console.log('Configuración de rotación cargada correctamente');
      setUpdateInfo({ loading: false, failed: false });
    }).catch((error) => {
      console.error('Error al cargar configuración de rotación:', error);
      setUpdateInfo({ loading: false, failed: true });
    });
  };

  return (
    <ThemedView style={styles.container}>
      {connected ? (
        <ThemedView style={styles.innerContainer}>
          <ThemedText>Valor Actual en dispositivo</ThemedText>
          <ThemedText>{rotationValue ?? '-'} grados</ThemedText>
          <ThemedText>Banda inferior (en grados enteros)</ThemedText>
          <TextInput defaultValue={String(minValue)} onSubmitEditing={onSubmitMinValue} editable={!updateInfo.loading}/>
          <ThemedText>Banda superior (en grados enteros)</ThemedText>
          <TextInput defaultValue={String(maxValue)} onSubmitEditing={onSubmitMaxValue} editable={!updateInfo.loading} />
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