import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { queryClient } from '@/lib/queryClient';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="restaurant" />
        <Stack.Screen name="auth" />
        <Stack.Screen
          name="cart"
          options={{
            headerShown: true,
            title: 'Your Cart',
            headerTintColor: '#101828',
          }}
        />
        <Stack.Screen
          name="checkout"
          options={{
            headerShown: true,
            title: 'Checkout',
            headerTintColor: '#101828',
          }}
        />
        <Stack.Screen
          name="order/[id]"
          options={{
            headerShown: true,
            title: 'Order Tracking',
            headerTintColor: '#101828',
          }}
        />
        <Stack.Screen
          name="admin"
          options={{
            headerShown: true,
            title: 'Admin Orders',
            headerTintColor: '#101828',
          }}
        />
        <Stack.Screen
          name="search"
          options={{
            headerShown: true,
            title: 'Search',
            headerTintColor: '#101828',
          }}
        />
      </Stack>
    </QueryClientProvider>
  );
}
