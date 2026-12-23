import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusBadge } from '@/components/StatusBadge';
import type { AdminOrderSummary } from '@/lib/queries';
import { Colors, Shadows } from '@/lib/theme';
import type { OrderStatus } from '@/types';

interface AdminOrderCardProps {
  order: AdminOrderSummary;
  isUpdating: boolean;
  onAdvanceStatus: (orderId: string, nextStatus: OrderStatus) => void;
  index?: number;
}

const NEXT_STATUS_CONFIG: Partial<
  Record<OrderStatus, { nextStatus: OrderStatus; buttonLabel: string }>
> = {
  placed: { nextStatus: 'preparing', buttonLabel: 'Mark Preparing' },
  preparing: { nextStatus: 'on_the_way', buttonLabel: 'Mark On the way' },
  on_the_way: { nextStatus: 'delivered', buttonLabel: 'Mark Delivered' },
};

function formatOrderDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function AdminOrderCard({
  order,
  isUpdating,
  onAdvanceStatus,
  index = 0,
}: AdminOrderCardProps) {
  const nextAction = NEXT_STATUS_CONFIG[order.status];
  const itemLabel =
    order.item_count === 1 ? '1 item' : `${order.item_count} items`;

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 6) * 45)
        .duration(300)
        .springify()}
      style={[styles.card, Shadows.card]}>
      <View style={styles.topRow}>
        <View style={styles.customerWrap}>
          <Text style={styles.customerName} numberOfLines={1}>
            {order.customer_name}
          </Text>
          <Text style={styles.date}>{formatOrderDate(order.created_at)}</Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      <Text style={styles.address} numberOfLines={2}>
        {order.address}
      </Text>

      <View style={styles.metaRow}>
        <Text style={styles.itemCount}>{itemLabel}</Text>
        <Text style={styles.total}>Rs.{Math.round(order.total)}</Text>
      </View>

      {nextAction ? (
        <PrimaryButton
          title={nextAction.buttonLabel}
          onPress={() => onAdvanceStatus(order.id, nextAction.nextStatus)}
          loading={isUpdating}
          disabled={isUpdating}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  customerWrap: {
    flex: 1,
    gap: 4,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  date: {
    fontSize: 12,
    color: Colors.muted,
  },
  address: {
    fontSize: 13,
    color: Colors.muted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
    paddingTop: 10,
  },
  itemCount: {
    fontSize: 13,
    color: Colors.muted,
  },
  total: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
});
