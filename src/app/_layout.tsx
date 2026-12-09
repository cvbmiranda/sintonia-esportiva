import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colors } from '../theme/tokens';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="game/secret" options={{ gestureEnabled: false }} />
        <Stack.Screen name="game/guess" options={{ gestureEnabled: false }} />
        <Stack.Screen name="game/reveal" options={{ gestureEnabled: false }} />
        <Stack.Screen name="game/summary" options={{ gestureEnabled: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
