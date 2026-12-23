import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { AdminOrderCard } from '@/components/AdminOrderCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  type AdminOrderSummary,
  fetchAllOrdersAdmin,
  queryKeys,
  updateOrderStatus,
} from '@/lib/queries';
import { queryClient } from '@/lib/queryClient';
import { isAdminUser, useRequireAuth } from '@/lib/useAuth';
import type { OrderStatus } from '@/types';

function OrderSeparator() {
  return <View style={styles.separator} />;
}

export default function AdminScreen() {
  const router = useRouter();
  const { session, user, isLoading: isAuthLoading } = useRequireAuth('/admin');
  const isAdmin = isAdminUser(user?.email);

  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const ordersQuery = useQuery({
    queryKey: queryKeys.adminOrders,
    queryFn: fetchAllOrdersAdmin,
    enabled: Boolean(session && isAdmin),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      orderId,
      nextStatus,
    }: {
      orderId: string;
      nextStatus: OrderStatus;
    }) => updateOrderStatus(orderId, nextStatus),
    onMutate: ({ orderId }) => {
      setActionError('');
      setUpdatingOrderId(orderId);
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.order(variables.orderId),
      });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: () => {
      setActionError(
        'Could not update order status. Check your admin RLS policy in Supabase.'
      );
    },
    onSettled: () => {
      setUpdatingOrderId(null);
    },
  });

  const handleAdvanceStatus = (orderId: string, nextStatus: OrderStatus) => {
    statusMutation.mutate({ orderId, nextStatus });
  };

  if (isAuthLoading || !session) {
    return (
      <ScreenContainer
        style={styles.screen}
        edges={['bottom', 'left', 'right']}>
        <LoadingSkeleton count={3} />
      </ScreenContainer>
    );
  }

  if (!isAdmin) {
    return (
      <ScreenContainer
        style={styles.centered}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="lock-closed-outline"
          message="Admin access is restricted to the configured admin account."
          actionLabel="Back to Profile"
          onAction={() => router.replace('/profile')}
        />
      </ScreenContainer>
    );
  }

  const orders = ordersQuery.data ?? [];

  return (
    <ScreenContainer
      style={styles.screen}
      edges={['bottom', 'left', 'right']}>
      {actionError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{actionError}</Text>
        </View>
      ) : null}

      {ordersQuery.isLoading ? (
        <LoadingSkeleton count={3} />
      ) : ordersQuery.isError ? (
        <EmptyState
          iconName="alert-circle-outline"
          message="Could not load orders. Please try again."
          actionLabel="Retry"
          onAction={() => void ordersQuery.refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          iconName="receipt-outline"
          message="No customer orders have been placed yet."
          actionLabel="Refresh"
          onAction={() => void ordersQuery.refetch()}
        />
      ) : (
        <FlatList<AdminOrderSummary>
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AdminOrderCard
              order={item}
              isUpdating={updatingOrderId === item.id}
              onAdvanceStatus={handleAdvanceStatus}
            />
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
  screen: {
    gap: 12,
  },
  centered: {
    justifyContent: 'center',
  },
  errorBanner: {
    backgroundColor: '#FEF3F2',
    borderWidth: 1,
    borderColor: '#B42318',
    borderRadius: 12,
    padding: 12,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#B42318',
  },
  listContent: {
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
});
