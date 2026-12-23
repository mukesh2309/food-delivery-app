import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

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
  if (quantity <= 0) {
    return (
      <AnimatedPressable
        style={[styles.addButton, Shadows.subtle]}
        onPress={onIncrement}
        scaleTo={0.94}>
        <Text style={styles.addButtonText}>ADD</Text>
      </AnimatedPressable>
    );
  }

  return (
    <LinearGradient
      colors={[...Gradients.brand]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.stepper, Shadows.brand]}>
      <AnimatedPressable
        style={styles.stepButton}
        onPress={onDecrement}
        scaleTo={0.85}
        accessibilityLabel="Decrease quantity">
        <Ionicons name="remove" size={16} color="#FFFFFF" />
      </AnimatedPressable>

      <Text style={styles.count}>{quantity}</Text>

      <AnimatedPressable
        style={styles.stepButton}
        onPress={onIncrement}
        scaleTo={0.85}
        accessibilityLabel="Increase quantity">
        <Ionicons name="add" size={16} color="#FFFFFF" />
      </AnimatedPressable>
    </LinearGradient>
  );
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
    fontWeight: '700',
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
    minWidth: 22,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
