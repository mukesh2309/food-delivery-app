import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Colors, Gradients, Shadows } from '@/lib/theme';

interface QuantityStepperProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
}: QuantityStepperProps) {
  const countScale = useSharedValue(1);

  useEffect(() => {
    if (quantity > 0) {
      countScale.value = withSequence(
        withSpring(1.3, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 260 })
      );
    }
  }, [quantity, countScale]);

  const countAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: countScale.value }],
  }));

  if (quantity <= 0) {
    return (
      <AnimatedPressable
        style={[styles.addButton, Shadows.subtle]}
        onPress={onIncrement}
        scaleTo={0.92}>
        <TextAddLabel />
      </AnimatedPressable>
    );
  }

  return (
    <Animated.View entering={ZoomIn.duration(180).springify()}>
      <LinearGradient
        colors={[...Gradients.brand]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.stepper, Shadows.brand]}>
        <AnimatedPressable
          style={styles.stepButton}
          onPress={onDecrement}
          scaleTo={0.82}
          accessibilityLabel="Decrease quantity">
          <Ionicons name="remove" size={16} color="#FFFFFF" />
        </AnimatedPressable>

        <Animated.Text style={[styles.count, countAnimatedStyle]}>
          {quantity}
        </Animated.Text>

        <AnimatedPressable
          style={styles.stepButton}
          onPress={onIncrement}
          scaleTo={0.82}
          accessibilityLabel="Increase quantity">
          <Ionicons name="add" size={16} color="#FFFFFF" />
        </AnimatedPressable>
      </LinearGradient>
    </Animated.View>
  );
}

function TextAddLabel() {
  return <Animated.Text style={styles.addButtonText}>ADD</Animated.Text>;
}

const styles = StyleSheet.create({
  addButton: {
    minWidth: 88,
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryDark,
    letterSpacing: 0.4,
  },
  stepper: {
    minHeight: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepButton: {
    width: 36,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
