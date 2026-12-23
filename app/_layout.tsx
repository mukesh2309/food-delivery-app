import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { queryClient } from '@/lib/queryClient';
import { Colors } from '@/lib/theme';

const STACK_HEADER_OPTIONS = {
  headerShown: true,
  headerTintColor: Colors.text,
  headerStyle: { backgroundColor: Colors.canvas },
  headerShadowVisible: false,
} as const;

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="restaurant" />
        <Stack.Screen name="auth" />
        <Stack.Screen
          name="cart"
          options={{ ...STACK_HEADER_OPTIONS, title: 'Your Cart' }}
        />
        <Stack.Screen
          name="checkout"
          options={{ ...STACK_HEADER_OPTIONS, title: 'Checkout' }}
        />
        <Stack.Screen
          name="order/[id]"
          options={{ ...STACK_HEADER_OPTIONS, title: 'Order Tracking' }}
        />
        <Stack.Screen
          name="admin"
          options={{ ...STACK_HEADER_OPTIONS, title: 'Admin Panel' }}
        />
        <Stack.Screen
          name="search"
          options={{ ...STACK_HEADER_OPTIONS, title: 'Search' }}
        />
      </Stack>
    </QueryClientProvider>
  );
}
