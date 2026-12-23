import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { OrderStatusTracker } from '@/components/OrderStatusTracker';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StatusBadge } from '@/components/StatusBadge';
import { fetchOrderById, type OrderDetails, queryKeys } from '@/lib/queries';
import { queryClient } from '@/lib/queryClient';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Colors, Gradients, Shadows } from '@/lib/theme';
import { useAuth } from '@/lib/useAuth';
import type { Order } from '@/types';

function formatOrderDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const orderId = typeof id === 'string' ? id : '';

  const { session, user, isLoading: isAuthLoading } = useAuth();

  useFocusEffect(
    useCallback(() => {
      if (!isAuthLoading && !session) {
        router.replace('/auth/login');
      }
    }, [isAuthLoading, session, router])
  );

  const orderQuery = useQuery({
    queryKey: queryKeys.order(orderId),
    queryFn: () => fetchOrderById(orderId),
    enabled: Boolean(orderId && session),
  });

  useEffect(() => {
    if (!orderId || !session || !isSupabaseConfigured) return;

    const channel = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          const updated = payload.new as Partial<Order>;
          if (updated.status) {
            queryClient.setQueryData<OrderDetails | null>(
              queryKeys.order(orderId),
              (prev) => (prev ? { ...prev, status: updated.status! } : prev)
            );
          }
          if (user?.id) {
            void queryClient.invalidateQueries({
              queryKey: queryKeys.orders(user.id),
            });
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [orderId, session, user?.id]);

  if (isAuthLoading || !session || orderQuery.isLoading) {
    return (
      <ScreenContainer
        style={styles.screen}
        edges={['bottom', 'left', 'right']}>
        <LoadingSkeleton count={2} />
      </ScreenContainer>
    );
  }

  if (orderQuery.isError) {
    return (
      <ScreenContainer
        style={styles.centered}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="alert-circle-outline"
          message="Could not load order details. Please try again."
          actionLabel="Retry"
          onAction={() => void orderQuery.refetch()}
        />
      </ScreenContainer>
    );
  }

  const order = orderQuery.data;

  if (!order) {
    return (
      <ScreenContainer
        style={styles.centered}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="receipt-outline"
          message="This order could not be found."
          actionLabel="Back to Orders"
          onAction={() => router.replace('/orders')}
        />
      </ScreenContainer>
    );
  }

  const itemTotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const gstAmount = Math.round(itemTotal * 0.05);
  const deliveryFee = Math.max(0, Math.round(order.total - itemTotal - gstAmount));

  return (
    <ScreenContainer
      style={styles.screen}
      edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[...Gradients.promo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, Shadows.brand]}>
          <View style={styles.headerTop}>
            <Text style={styles.dateText}>
              {formatOrderDate(order.created_at)}
            </Text>
            <StatusBadge status={order.status} />
          </View>
          <Text style={styles.heroHeadline}>
            {order.status === 'delivered'
              ? 'Order Delivered!'
              : order.status === 'cancelled'
                ? 'Order Cancelled'
                : 'Tracking your order live'}
          </Text>
          {order.status !== 'cancelled' ? (
            <View style={styles.etaTrack}>
              <View
                style={[
                  styles.etaFill,
                  {
                    width:
                      order.status === 'placed'
                        ? '25%'
                        : order.status === 'preparing'
                          ? '50%'
                          : order.status === 'on_the_way'
                            ? '75%'
                            : '100%',
                  },
                ]}
              />
            </View>
          ) : null}
          <View style={styles.liveRow}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Real-time updates active</Text>
          </View>
        </LinearGradient>

        <OrderStatusTracker status={order.status} />

        <View style={[styles.card, Shadows.card]}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressRow}>
            <View style={styles.pinBox}>
              <Ionicons name="location" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.addressText}>{order.address}</Text>
          </View>
        </View>

        <View style={[styles.card, Shadows.card]}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          <View style={styles.itemsList}>
            {order.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemLeft}>
                  <View
                    style={[
                      styles.vegBadge,
                      item.menu_item?.is_veg !== false
                        ? styles.vegBorder
                        : styles.nonVegBorder,
                    ]}>
                    <View
                      style={[
                        styles.vegDot,
                        item.menu_item?.is_veg !== false
                          ? styles.vegFill
                          : styles.nonVegFill,
                      ]}
                    />
                  </View>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {item.quantity}x {item.menu_item?.name ?? 'Menu item'}
                  </Text>
                </View>
                <Text style={styles.itemPrice}>
                  Rs.{Math.round(item.price * item.quantity)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.card, Shadows.card]}>
          <Text style={styles.sectionTitle}>Bill Details</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item total</Text>
            <Text style={styles.billValue}>Rs.{Math.round(itemTotal)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery fee</Text>
            <Text
              style={
                deliveryFee === 0 ? styles.freeValue : styles.billValue
              }>
              {deliveryFee === 0 ? 'FREE' : `Rs.${deliveryFee}`}
            </Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>GST (5%)</Text>
            <Text style={styles.billValue}>Rs.{gstAmount}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Payment</Text>
            <Text style={styles.billValue}>
              {order.payment_id ? 'Paid Online' : 'Cash on Delivery'}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>To pay</Text>
            <Text style={styles.totalValue}>Rs.{Math.round(order.total)}</Text>
          </View>
        </View>

        <PrimaryButton
          title="Back to Home"
          variant="secondary"
          onPress={() => router.replace('/')}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: 12,
  },
  centered: {
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 24,
  },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    gap: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateText: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    fontWeight: '500',
  },
  heroHeadline: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  etaTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
    marginVertical: 4,
  },
  etaFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  liveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  liveText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    opacity: 0.95,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pinBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  itemsList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vegBadge: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegBorder: {
    borderColor: Colors.success,
  },
  nonVegBorder: {
    borderColor: Colors.error,
  },
  vegDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  vegFill: {
    backgroundColor: Colors.success,
  },
  nonVegFill: {
    backgroundColor: Colors.error,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billLabel: {
    fontSize: 14,
    color: Colors.muted,
  },
  billValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  freeValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.success,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surface,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
});
