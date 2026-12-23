import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
      <Pressable style={styles.addButton} onPress={onIncrement}>
        <Text style={styles.addButtonText}>ADD</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.stepper}>
      <Pressable
        style={styles.stepButton}
        onPress={onDecrement}
        accessibilityLabel="Decrease quantity">
        <Ionicons name="remove" size={16} color="#F97316" />
      </Pressable>

      <Text style={styles.count}>{quantity}</Text>

      <Pressable
        style={styles.stepButton}
        onPress={onIncrement}
        accessibilityLabel="Increase quantity">
        <Ionicons name="add" size={16} color="#F97316" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    minWidth: 88,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F97316',
  },
  stepper: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F97316',
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepButton: {
    width: 40,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    minWidth: 24,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
});
