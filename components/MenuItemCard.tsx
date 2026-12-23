import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { QuantityStepper } from '@/components/QuantityStepper';
import type { MenuItem } from '@/types';

interface MenuItemCardProps {
  item: MenuItem;
  quantity?: number;
  onAdd?: (item: MenuItem) => void;
  onIncrement?: (item: MenuItem) => void;
  onDecrement?: (item: MenuItem) => void;
  onPress?: (item: MenuItem) => void;
}

export function MenuItemCard({
  item,
  quantity = 0,
  onAdd,
  onIncrement,
  onDecrement,
  onPress,
}: MenuItemCardProps) {
  const showStepper = Boolean(onAdd || onIncrement || onDecrement);

  const content = (
    <View style={styles.card}>
      <Image
        source={item.image_url ? { uri: item.image_url } : undefined}
        style={styles.image}
        contentFit="cover"
      />

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.vegBadge,
              item.is_veg ? styles.vegBorder : styles.nonVegBorder,
            ]}>
            <View
              style={[
                styles.vegDot,
                item.is_veg ? styles.vegFill : styles.nonVegFill,
              ]}
            />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
        </View>

        {item.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}

        <View style={styles.bottomRow}>
          <Text style={styles.price}>Rs.{Math.round(item.price)}</Text>
          {showStepper ? (
            <QuantityStepper
              quantity={quantity}
              onIncrement={() =>
                quantity > 0 ? onIncrement?.(item) : onAdd?.(item)
              }
              onDecrement={() => onDecrement?.(item)}
            />
          ) : (
            <Text style={styles.viewText}>View restaurant</Text>
          )}
        </View>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={() => onPress(item)}>{content}</Pressable>
    );
  }

  return content;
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
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#EAECF0',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 4,
  },
  titleRow: {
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
  description: {
    fontSize: 12,
    color: '#667085',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: '#101828',
  },
  viewText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F97316',
  },
});
