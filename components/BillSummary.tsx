import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Colors, Gradients, Shadows } from '@/lib/theme';

interface BillSummaryProps {
  itemTotal: number;
  deliveryFee: number;
  gstAmount: number;
  grandTotal: number;
  isFreeDelivery: boolean;
  amountForFreeDelivery: number;
}

export function BillSummary({
  itemTotal,
  deliveryFee,
  gstAmount,
  grandTotal,
  isFreeDelivery,
  amountForFreeDelivery,
}: BillSummaryProps) {
  const targetPercent = Math.min(100, Math.max(6, (itemTotal / 300) * 100));
  const progress = useSharedValue(targetPercent);

  useEffect(() => {
    progress.value = withSpring(targetPercent, { damping: 16, stiffness: 160 });
  }, [targetPercent, progress]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <View style={[styles.card, Shadows.card]}>
      <Text style={styles.sectionTitle}>Bill Summary</Text>

      <View
        style={[
          styles.deliveryBanner,
          isFreeDelivery ? styles.bannerSuccess : styles.bannerInfo,
        ]}>
        <View style={styles.bannerTop}>
          <Ionicons
            name={isFreeDelivery ? 'checkmark-circle' : 'bicycle'}
            size={18}
            color={isFreeDelivery ? Colors.success : Colors.primaryDark}
          />
          <Text
            style={
              isFreeDelivery ? styles.bannerSuccessText : styles.bannerInfoText
            }>
            {isFreeDelivery
              ? 'FREE delivery unlocked on this order!'
              : `Add Rs.${Math.round(amountForFreeDelivery)} more for FREE delivery`}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFillWrap, barStyle]}>
            {isFreeDelivery ? (
              <View style={styles.progressFull} />
            ) : (
              <LinearGradient
                colors={[...Gradients.brand]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressGradient}
              />
            )}
          </Animated.View>
        </View>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Item total</Text>
        <Text style={styles.value}>Rs.{Math.round(itemTotal)}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Delivery fee</Text>
        <Text style={isFreeDelivery ? styles.freeValue : styles.value}>
          {isFreeDelivery ? 'FREE' : `Rs.${Math.round(deliveryFee)}`}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>GST (5%)</Text>
        <Text style={styles.value}>Rs.{Math.round(gstAmount)}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.totalLabel}>To pay</Text>
        <Text style={styles.totalValue}>Rs.{Math.round(grandTotal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  deliveryBanner: {
    padding: 12,
    borderRadius: 14,
    gap: 8,
  },
  bannerInfo: {
    backgroundColor: Colors.primarySoft,
  },
  bannerSuccess: {
    backgroundColor: Colors.successSoft,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerInfoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  bannerSuccessText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.success,
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    overflow: 'hidden',
  },
  progressFillWrap: {
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressGradient: {
    flex: 1,
  },
  progressFull: {
    flex: 1,
    backgroundColor: Colors.success,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    color: Colors.muted,
  },
  value: {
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
