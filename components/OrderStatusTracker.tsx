import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import type { OrderStatus } from '@/types';

interface OrderStatusTrackerProps {
  status: OrderStatus;
}

interface StepConfig {
  key: Exclude<OrderStatus, 'cancelled'>;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const STEPS: StepConfig[] = [
  {
    key: 'placed',
    title: 'Placed',
    subtitle: 'We received your order',
    icon: 'receipt-outline',
  },
  {
    key: 'preparing',
    title: 'Preparing',
    subtitle: 'Restaurant is cooking your food',
    icon: 'restaurant-outline',
  },
  {
    key: 'on_the_way',
    title: 'On the way',
    subtitle: 'Delivery partner is heading to you',
    icon: 'bicycle-outline',
  },
  {
    key: 'delivered',
    title: 'Delivered',
    subtitle: 'Enjoy your meal!',
    icon: 'checkmark-circle-outline',
  },
];

export function OrderStatusTracker({ status }: OrderStatusTrackerProps) {
  if (status === 'cancelled') {
    return (
      <View style={styles.cancelledCard}>
        <Ionicons name="close-circle" size={24} color="#B42318" />
        <View style={styles.cancelledTextWrap}>
          <Text style={styles.cancelledTitle}>Order Cancelled</Text>
          <Text style={styles.cancelledSubtitle}>
            This order was cancelled and will not be delivered.
          </Text>
        </View>
      </View>
    );
  }

  const activeIndex = STEPS.findIndex((step) => step.key === status);

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Order Status</Text>

      <View style={styles.stepsList}>
        {STEPS.map((step, index) => {
          const isCompleted = index <= activeIndex;
          const isCurrent = index === activeIndex;
          const isDeliveredStep = step.key === 'delivered' && isCurrent;
          const isLast = index === STEPS.length - 1;

          const circleBg = isDeliveredStep
            ? '#067647'
            : isCompleted
              ? '#F97316'
              : '#F9FAFB';
          const circleBorder = isDeliveredStep
            ? '#067647'
            : isCompleted
              ? '#F97316'
              : '#EAECF0';
          const lineColor = index < activeIndex ? '#F97316' : '#EAECF0';

          return (
            <View key={step.key} style={styles.stepRow}>
              <View style={styles.railColumn}>
                <View
                  style={[
                    styles.circle,
                    {
                      backgroundColor: circleBg,
                      borderColor: circleBorder,
                    },
                  ]}>
                  <Ionicons
                    name={step.icon}
                    size={16}
                    color={isCompleted ? '#FFFFFF' : '#667085'}
                  />
                </View>
                {!isLast ? (
                  <View
                    style={[styles.connector, { backgroundColor: lineColor }]}
                  />
                ) : null}
              </View>

              <View
                style={[styles.stepContent, !isLast && styles.stepSpacing]}>
                <View style={styles.stepHeader}>
                  <Text
                    style={[
                      styles.stepTitle,
                      isCompleted && styles.stepTitleActive,
                      isCurrent && styles.stepTitleCurrent,
                    ]}>
                    {step.title}
                  </Text>
                  {isCurrent ? (
                    <View
                      style={[
                        styles.currentPill,
                        isDeliveredStep && styles.deliveredPill,
                      ]}>
                      <Text
                        style={[
                          styles.currentPillText,
                          isDeliveredStep && styles.deliveredPillText,
                        ]}>
                        Current
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  stepsList: {
    gap: 0,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
  },
  railColumn: {
    alignItems: 'center',
    width: 32,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 24,
    marginVertical: 4,
  },
  stepContent: {
    flex: 1,
    gap: 4,
    paddingTop: 4,
  },
  stepSpacing: {
    paddingBottom: 20,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#667085',
  },
  stepTitleActive: {
    color: '#101828',
  },
  stepTitleCurrent: {
    fontWeight: '700',
  },
  stepSubtitle: {
    fontSize: 12,
    color: '#667085',
  },
  currentPill: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  currentPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#C2410C',
  },
  deliveredPill: {
    backgroundColor: '#ECFDF3',
    borderColor: '#ABEFC6',
  },
  deliveredPillText: {
    color: '#067647',
  },
  cancelledCard: {
    backgroundColor: '#FEF3F2',
    borderWidth: 1,
    borderColor: '#FECDCA',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cancelledTextWrap: {
    flex: 1,
    gap: 4,
  },
  cancelledTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B42318',
  },
  cancelledSubtitle: {
    fontSize: 13,
    color: '#B42318',
  },
});
