import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Shadows } from '@/lib/theme';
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
    icon: 'receipt',
  },
  {
    key: 'preparing',
    title: 'Preparing',
    subtitle: 'Restaurant is cooking your food',
    icon: 'restaurant',
  },
  {
    key: 'on_the_way',
    title: 'On the way',
    subtitle: 'Delivery partner is heading to you',
    icon: 'bicycle',
  },
  {
    key: 'delivered',
    title: 'Delivered',
    subtitle: 'Enjoy your meal!',
    icon: 'checkmark-circle',
  },
];

function PulsingCircle({
  bg,
  icon,
  isCurrent,
  isCompleted,
}: {
  bg: string;
  icon: keyof typeof Ionicons.glyphMap;
  isCurrent: boolean;
  isCompleted: boolean;
}) {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (!isCurrent) {
      pulse.value = 1;
      return;
    }
    pulse.value = withRepeat(withTiming(1.16, { duration: 900 }), -1, true);
  }, [isCurrent, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.circle,
        { backgroundColor: bg },
        isCurrent && Shadows.brand,
        pulseStyle,
      ]}>
      <Ionicons
        name={icon}
        size={16}
        color={isCompleted ? '#FFFFFF' : Colors.muted}
      />
    </Animated.View>
  );
}

export function OrderStatusTracker({ status }: OrderStatusTrackerProps) {
  if (status === 'cancelled') {
    return (
      <View style={[styles.cancelledCard, Shadows.card]}>
        <Ionicons name="close-circle" size={26} color={Colors.error} />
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
    <View style={[styles.card, Shadows.card]}>
      <Text style={styles.sectionTitle}>Order Progress</Text>

      <View style={styles.stepsList}>
        {STEPS.map((step, index) => {
          const isCompleted = index <= activeIndex;
          const isCurrent = index === activeIndex;
          const isDeliveredStep = step.key === 'delivered' && isCurrent;
          const isLast = index === STEPS.length - 1;

          const circleBg = isDeliveredStep
            ? Colors.success
            : isCompleted
              ? Colors.primary
              : Colors.surface;
          const lineColor =
            index < activeIndex ? Colors.primary : Colors.surface;

          return (
            <View key={step.key} style={styles.stepRow}>
              <View style={styles.railColumn}>
                <PulsingCircle
                  bg={circleBg}
                  icon={step.icon}
                  isCurrent={isCurrent}
                  isCompleted={isCompleted}
                />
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
                        {isDeliveredStep ? 'Completed' : 'In progress'}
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
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  stepsList: {
    gap: 0,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 14,
  },
  railColumn: {
    alignItems: 'center',
    width: 36,
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    width: 3,
    flex: 1,
    minHeight: 24,
    marginVertical: 4,
    borderRadius: 999,
  },
  stepContent: {
    flex: 1,
    gap: 4,
    paddingTop: 6,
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
    color: Colors.muted,
  },
  stepTitleActive: {
    color: Colors.text,
    fontWeight: '700',
  },
  stepSubtitle: {
    fontSize: 12,
    color: Colors.muted,
  },
  currentPill: {
    backgroundColor: Colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  currentPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  deliveredPill: {
    backgroundColor: Colors.successSoft,
  },
  deliveredPillText: {
    color: Colors.success,
  },
  cancelledCard: {
    backgroundColor: Colors.errorSoft,
    borderRadius: 20,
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
    color: Colors.error,
  },
  cancelledSubtitle: {
    fontSize: 13,
    color: Colors.error,
  },
});
