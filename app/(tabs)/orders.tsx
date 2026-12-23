import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { OrderCard } from '@/components/OrderCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { fetchUserOrders, type OrderSummary, queryKeys } from '@/lib/queries';
import { Colors } from '@/lib/theme';
import { useRequireAuth } from '@/lib/useAuth';

function OrderSeparator() {
  return <View style={styles.separator} />;
}

export default function OrdersScreen() {
  const router = useRouter();
  const { session, user, isLoading: isAuthLoading } = useRequireAuth('/orders');

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders(user?.id ?? ''),
    queryFn: () => fetchUserOrders(user!.id),
    enabled: Boolean(user?.id),
  });

  const orders = ordersQuery.data ?? [];

  const handleOrderPress = (id: string) => {
    router.push({ pathname: '/order/[id]', params: { id } });
  };

  if (isAuthLoading || !session || ordersQuery.isLoading) {
    return (
      <ScreenContainer style={styles.container}>
        <Text style={styles.title}>My Orders</Text>
        <LoadingSkeleton count={3} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>My Orders</Text>

      {ordersQuery.isError ? (
        <EmptyState
          iconName="alert-circle-outline"
          message="Could not load your orders right now. Please try again."
          actionLabel="Retry"
          onAction={() => void ordersQuery.refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          iconName="receipt-outline"
          message="You have not placed any orders yet."
          actionLabel="Browse Restaurants"
          onAction={() => router.replace('/')}
        />
      ) : (
        <FlatList<OrderSummary>
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <OrderCard order={item} index={index} onPress={handleOrderPress} />
          )}
          ItemSeparatorComponent={OrderSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={ordersQuery.isRefetching}
          onRefresh={() => void ordersQuery.refetch()}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  listContent: {
    paddingBottom: 104,
  },
  separator: {
    height: 14,
  },
});
