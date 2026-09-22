import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { BluetoothProvider } from '@/context/BluetoothContext';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  if (!loaded) {
    // Async font loading only occurs in development.
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <BluetoothProvider>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: true, title: "Configuración de Instrumento" }} />
          <Stack.Screen name="scalesSetup" options={{ headerShown: true, title: "Configuración de Escalas" }} />
          <Stack.Screen name="noteSetup" options={{ headerShown: true, title: "Configuración del Selector de Nota" }} />
          <Stack.Screen name="expressionSetup" options={{ headerShown: true, title: "Configuración del Selector de Expresividad" }} />
        </Stack>
        <StatusBar style="auto" />
      </BluetoothProvider>
    </ThemeProvider>
  );
}
