import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { QuantityStepper } from '@/components/QuantityStepper';
import { Colors, Shadows } from '@/lib/theme';
import type { MenuItem } from '@/types';

interface MenuItemCardProps {
  item: MenuItem;
  index?: number;
  quantity?: number;
  onAdd?: (item: MenuItem) => void;
  onIncrement?: (item: MenuItem) => void;
  onDecrement?: (item: MenuItem) => void;
  onPress?: (item: MenuItem) => void;
}

export function MenuItemCard({
  item,
  index = 0,
  quantity = 0,
  onAdd,
  onIncrement,
  onDecrement,
  onPress,
}: MenuItemCardProps) {
  const showStepper = Boolean(onAdd || onIncrement || onDecrement);

  const cardInner = (
    <View style={[styles.card, Shadows.card]}>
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
            <View style={styles.viewPill}>
              <Text style={styles.viewText}>View menu</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 8) * 45)
        .duration(320)
        .springify()}>
      {onPress ? (
        <AnimatedPressable onPress={() => onPress(item)} scaleTo={0.98}>
          {cardInner}
        </AnimatedPressable>
      ) : (
        cardInner
      )}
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
    width: 96,
    height: 96,
    borderRadius: 14,
    backgroundColor: Colors.surface,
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
  description: {
    fontSize: 12,
    lineHeight: 17,
    color: Colors.muted,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  viewPill: {
    backgroundColor: Colors.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  viewText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
});
