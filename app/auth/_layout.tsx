import { Stack } from 'expo-router';

import { Colors } from '@/lib/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: Colors.text,
        headerStyle: { backgroundColor: Colors.canvas },
        headerShadowVisible: false,
      }}>
      <Stack.Screen name="login" options={{ title: 'Sign In' }} />
      <Stack.Screen name="signup" options={{ title: 'Sign Up' }} />
    </Stack>
  );
}
