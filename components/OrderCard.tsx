import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { StatusBadge } from '@/components/StatusBadge';
import type { OrderSummary } from '@/lib/queries';
import { Colors, Shadows } from '@/lib/theme';

interface OrderCardProps {
  order: OrderSummary;
  onPress: (id: string) => void;
  index?: number;
}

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

export function OrderCard({ order, onPress, index = 0 }: OrderCardProps) {
  const itemLabel =
    order.item_count === 1 ? '1 item' : `${order.item_count} items`;

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 6) * 50)
        .duration(320)
        .springify()}>
      <AnimatedPressable
        style={[styles.card, Shadows.card]}
        onPress={() => onPress(order.id)}
        scaleTo={0.98}>
        <View style={styles.topRow}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color={Colors.muted} />
            <Text style={styles.date}>{formatOrderDate(order.created_at)}</Text>
          </View>
          <StatusBadge status={order.status} />
        </View>

        <Text style={styles.address} numberOfLines={1}>
          {order.address}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.itemCount}>{itemLabel}</Text>
          <View style={styles.totalPill}>
            <Text style={styles.total}>Rs.{Math.round(order.total)}</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
          </View>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  date: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '500',
  },
  address: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
  },
  itemCount: {
    fontSize: 13,
    color: Colors.muted,
  },
  totalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  total: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
});
