import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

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
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Bill Summary</Text>

      <View
        style={[
          styles.deliveryBanner,
          isFreeDelivery ? styles.bannerSuccess : styles.bannerInfo,
        ]}>
        <Ionicons
          name={isFreeDelivery ? 'checkmark-circle' : 'bicycle-outline'}
          size={18}
          color={isFreeDelivery ? '#067647' : '#C2410C'}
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  bannerInfo: {
    backgroundColor: '#F9FAFB',
    borderColor: '#EAECF0',
  },
  bannerSuccess: {
    backgroundColor: '#F9FAFB',
    borderColor: '#067647',
  },
  bannerInfoText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#C2410C',
  },
  bannerSuccessText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#067647',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    color: '#667085',
  },
  value: {
    fontSize: 14,
    color: '#101828',
  },
  freeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#067647',
  },
  divider: {
    height: 1,
    backgroundColor: '#EAECF0',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
  },
});
