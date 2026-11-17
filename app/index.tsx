import React, { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';

import AppButton from '@/components/AppButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { BluetoothContext } from '@/context/BluetoothContext';
import { useRouter } from 'expo-router';

export default function Home() {
  const router = useRouter();
  const { device, scanAndConnect, connected } = useContext(BluetoothContext);
  const [scanning, setScanning] = useState<boolean>(false);

  const handleScan = async () => {
    if (!scanning && (!connected || !device)) {
      setScanning(true);
      await scanAndConnect();
    }
  }

  const goToSetupNoteRange = () => { router.navigate('/noteSetup') };
  const goToSetupExpressionRange = () => { router.navigate('/expressionSetup') };
  const goToSetupScales = () => { router.navigate('/scalesSetup') };

  return (
    <ThemedView style={styles.container}>
      {!device || !connected ? (<ThemedView style={styles.innerContainer}>
        <ThemedText style={styles.legend}>Empareja el dispositivo para comenzar a configurar</ThemedText>
        <AppButton disabled={scanning} onPress={handleScan} title='Emparejar Dispositivo' />
        {scanning && (<ThemedText style={styles.legend}>Buscando...</ThemedText>)}
      </ThemedView>) : (
        <ThemedView style={styles.innerContainer}>
          <ThemedText style={styles.legend}>Dispositivo conectado <ThemedText>{device.name}</ThemedText></ThemedText>
          <AppButton onPress={goToSetupScales} title='Configurar Escalas' />
          <AppButton onPress={goToSetupNoteRange} title='Configurar Selector de Nota' />
          <AppButton onPress={goToSetupExpressionRange} title='Configurar Selector de Expresividad' />
        </ThemedView>      
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    padding: 16,
  },
  scanContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    gap: 16
  },
  legend: {
    textAlign: 'center',
  }
});