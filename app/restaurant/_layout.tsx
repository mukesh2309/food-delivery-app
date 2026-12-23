import { Stack } from 'expo-router';

import { Colors } from '@/lib/theme';

export default function RestaurantLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: Colors.text,
        headerStyle: { backgroundColor: Colors.canvas },
        headerShadowVisible: false,
      }}>
      <Stack.Screen name="[id]" options={{ title: 'Menu' }} />
    </Stack>
  );
}
