import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutRight,
  LinearTransition,
} from 'react-native-reanimated';

import { QuantityStepper } from '@/components/QuantityStepper';
import { Colors, Shadows } from '@/lib/theme';
import type { CartItem } from '@/store/cartStore';

interface CartItemRowProps {
  item: CartItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
}

export function CartItemRow({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemRowProps) {
  const { menuItem, quantity } = item;
  const lineTotal = Math.round(menuItem.price * quantity);

  return (
    <Animated.View
      entering={FadeInDown.duration(260).springify()}
      exiting={FadeOutRight.duration(220)}
      layout={LinearTransition.springify()}
      style={[styles.card, Shadows.card]}>
      <Image
        source={menuItem.image_url ? { uri: menuItem.image_url } : undefined}
        style={styles.image}
        contentFit="cover"
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.titleRow}>
            <View
              style={[
                styles.vegBadge,
                menuItem.is_veg ? styles.vegBorder : styles.nonVegBorder,
              ]}>
              <View
                style={[
                  styles.vegDot,
                  menuItem.is_veg ? styles.vegFill : styles.nonVegFill,
                ]}
              />
            </View>
            <Text style={styles.name} numberOfLines={1}>
              {menuItem.name}
            </Text>
          </View>

          <Pressable
            style={styles.removeButton}
            onPress={onRemove}
            accessibilityLabel={`Remove ${menuItem.name}`}>
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
          </Pressable>
        </View>

        <Text style={styles.unitPrice}>
          Rs.{Math.round(menuItem.price)} each
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.lineTotal}>Rs.{lineTotal}</Text>
          <QuantityStepper
            quantity={quantity}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 14,
    backgroundColor: Colors.surface,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vegBadge: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegBorder: {
    borderColor: Colors.success,
  },
  nonVegBorder: {
    borderColor: Colors.error,
  },
  vegDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  vegFill: {
    backgroundColor: Colors.success,
  },
  nonVegFill: {
    backgroundColor: Colors.error,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: Colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitPrice: {
    fontSize: 12,
    color: Colors.muted,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
});
