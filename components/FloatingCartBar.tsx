import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Gradients, Shadows } from '@/lib/theme';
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
    <Animated.View
      entering={FadeInDown.springify().damping(18)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.wrapper, { bottom: bottomOffset }]}>
      <AnimatedPressable
        onPress={() => router.push('/cart')}
        scaleTo={0.97}
        style={[styles.shadowWrap, Shadows.brand]}>
        <LinearGradient
          colors={[...Gradients.promo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.bar}>
          <View style={styles.left}>
            <Text style={styles.summary}>
              {itemLabel} • Rs.{Math.round(totalPrice)}
            </Text>
            <Text style={styles.subtext}>Extra charges may apply</Text>
          </View>

          <View style={styles.ctaPill}>
            <Text style={styles.cta}>View Cart</Text>
            <Ionicons name="bag-handle" size={16} color="#EA580C" />
          </View>
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  shadowWrap: {
    borderRadius: 16,
  },
  bar: {
    minHeight: 58,
    borderRadius: 16,
    paddingHorizontal: 14,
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
  ctaPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cta: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EA580C',
  },
});
