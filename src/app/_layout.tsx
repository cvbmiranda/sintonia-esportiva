import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
} from '@expo-google-fonts/barlow-condensed';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '../theme/ThemeContext';
import { fonts, TEMAS } from '../theme/tokens';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.semiBold]: BarlowCondensed_600SemiBold,
    [fonts.bold]: BarlowCondensed_700Bold,
    [fonts.extraBold]: BarlowCondensed_800ExtraBold,
    [fonts.digital]: require('../../assets/fonts/DSEG7Classic-Bold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: TEMAS.geral.bg }}>
      <ThemeProvider temaInicial="geral">
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: TEMAS.geral.bg },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="setup" />
          <Stack.Screen name="game/secret" options={{ gestureEnabled: false }} />
          <Stack.Screen name="game/guess" options={{ gestureEnabled: false }} />
          <Stack.Screen name="game/reveal" options={{ gestureEnabled: false }} />
          <Stack.Screen name="game/summary" options={{ gestureEnabled: false }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
