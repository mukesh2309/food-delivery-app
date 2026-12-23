import { StyleSheet, Text, View } from 'react-native';

import type { OrderStatus } from '@/types';

interface StatusBadgeProps {
  status: OrderStatus;
}

const STATUS_STYLES: Record<
  OrderStatus,
  { label: string; bg: string; border: string; text: string }
> = {
  placed: {
    label: 'Placed',
    bg: '#EFF6FF',
    border: '#BFDBFE',
    text: '#1D4ED8',
  },
  preparing: {
    label: 'Preparing',
    bg: '#FFF7ED',
    border: '#FED7AA',
    text: '#F97316',
  },
  on_the_way: {
    label: 'On the way',
    bg: '#F5F3FF',
    border: '#DDD6FE',
    text: '#7C3AED',
  },
  delivered: {
    label: 'Delivered',
    bg: '#ECFDF3',
    border: '#ABEFC6',
    text: '#067647',
  },
  cancelled: {
    label: 'Cancelled',
    bg: '#FEF3F2',
    border: '#FECDCA',
    text: '#B42318',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const styleConfig = STATUS_STYLES[status] ?? STATUS_STYLES.placed;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: styleConfig.bg,
          borderColor: styleConfig.border,
        },
      ]}>
      <Text style={[styles.label, { color: styleConfig.text }]}>
        {styleConfig.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
