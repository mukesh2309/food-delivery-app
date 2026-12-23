import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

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

  const badgeScale = useSharedValue(1);

  useEffect(() => {
    if (totalItems > 0) {
      badgeScale.value = withSequence(
        withSpring(1.12, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 260 })
      );
    }
  }, [totalItems, badgeScale]);

  const badgeAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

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
          <Animated.View style={[styles.left, badgeAnimStyle]}>
            <View style={styles.countCircle}>
              <Text style={styles.countCircleText}>{totalItems}</Text>
            </View>
            <View style={styles.textCol}>
              <Text style={styles.summary}>
                {itemLabel} • Rs.{Math.round(totalPrice)}
              </Text>
              <Text style={styles.subtext}>Tap to review order</Text>
            </View>
          </Animated.View>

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
    borderRadius: 18,
  },
  bar: {
    minHeight: 62,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  countCircle: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countCircleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  textCol: {
    flex: 1,
    gap: 2,
  },
  summary: {
    fontSize: 15,
    fontWeight: '800',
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
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cta: {
    fontSize: 14,
    fontWeight: '800',
    color: '#EA580C',
  },
});
