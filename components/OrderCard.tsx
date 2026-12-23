import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import type { OrderSummary } from '@/lib/queries';

interface OrderCardProps {
  order: OrderSummary;
  onPress: (id: string) => void;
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

export function OrderCard({ order, onPress }: OrderCardProps) {
  const itemLabel =
    order.item_count === 1 ? '1 item' : `${order.item_count} items`;

  return (
    <Pressable style={styles.card} onPress={() => onPress(order.id)}>
      <View style={styles.topRow}>
        <Text style={styles.date}>{formatOrderDate(order.created_at)}</Text>
        <StatusBadge status={order.status} />
      </View>

      <Text style={styles.address} numberOfLines={1}>
        {order.address}
      </Text>

      <View style={styles.divider} />

      <View style={styles.bottomRow}>
        <Text style={styles.itemCount}>{itemLabel}</Text>
        <View style={styles.totalRow}>
          <Text style={styles.total}>Rs.{Math.round(order.total)}</Text>
          <Ionicons name="chevron-forward" size={16} color="#667085" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  date: {
    fontSize: 12,
    color: '#667085',
  },
  address: {
    fontSize: 14,
    color: '#101828',
  },
  divider: {
    height: 1,
    backgroundColor: '#EAECF0',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemCount: {
    fontSize: 13,
    color: '#667085',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  total: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
  },
});
