import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCartStore } from '@/store/cartStore';

interface FloatingCartBarProps {
  bottomOffset?: number;
}

export function FloatingCartBar({ bottomOffset = 16 }: FloatingCartBarProps) {
  const router = useRouter();
  const totalItems = useCartStore((state) => state.getTotalItems());
  const totalPrice = useCartStore((state) => state.getTotalPrice());

  if (totalItems <= 0) {
    return null;
  }

  const itemLabel = totalItems === 1 ? '1 item' : `${totalItems} items`;

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]}>
      <Pressable style={styles.bar} onPress={() => router.push('/cart')}>
        <View style={styles.left}>
          <Text style={styles.summary}>
            {itemLabel} • Rs.{Math.round(totalPrice)}
          </Text>
          <Text style={styles.subtext}>Extra charges may apply</Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.cta}>View Cart</Text>
          <Ionicons name="bag-handle-outline" size={18} color="#FFFFFF" />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  bar: {
    minHeight: 52,
    backgroundColor: '#F97316',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flex: 1,
    gap: 2,
  },
  summary: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtext: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cta: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
