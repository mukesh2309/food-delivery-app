import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { QuantityStepper } from '@/components/QuantityStepper';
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
    <View style={styles.card}>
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
            <Ionicons name="trash-outline" size={18} color="#B42318" />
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
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#EAECF0',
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vegBorder: {
    borderColor: '#067647',
  },
  nonVegBorder: {
    borderColor: '#B42318',
  },
  vegDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  vegFill: {
    backgroundColor: '#067647',
  },
  nonVegFill: {
    backgroundColor: '#B42318',
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
  removeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  unitPrice: {
    fontSize: 12,
    color: '#667085',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
  },
});
