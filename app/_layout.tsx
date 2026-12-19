import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { GymProvider } from '../hooks/useGym';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GymProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.bg },
            animation: 'slide_from_right',
          }}
        />
      </GymProvider>
    </SafeAreaProvider>
  );
}
