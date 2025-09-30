import React, { useContext, useState } from 'react';
import { Button, StyleSheet } from 'react-native';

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

  const goToSetupBendingRange = () => { router.navigate('/distanceSetup') };
  const goToSetupRotationRange = () => { router.navigate('/rotationSetup') };
  const goToSetupScales = () => { router.navigate('/scalesSetup') };

  return (
    <ThemedView style={styles.container}>
      {!device || !connected ? (<ThemedView style={styles.innerContainer}>
        <Button disabled={scanning} onPress={handleScan} title='Emparejar Dispositivo' />
        {scanning && (<ThemedText>Buscando...</ThemedText>)}
      </ThemedView>) : (
        <ThemedView style={styles.innerContainer}>
          <ThemedText>Dispositivo conectado <ThemedText>{device.name}</ThemedText></ThemedText>
          <Button onPress={goToSetupBendingRange} title='Configurar Rango de Distancia' />
          <Button onPress={goToSetupRotationRange} title='Configurar Rango de Rotación' />
          <Button onPress={goToSetupScales} title='Configurar Escalas' />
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
    flexDirection: 'column',
    gap: 16
  }
});