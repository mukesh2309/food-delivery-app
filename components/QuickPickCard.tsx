import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import type { FeaturedDish } from '@/lib/queries';
import { Colors, Gradients, Shadows } from '@/lib/theme';

interface QuickPickCardProps {
  dish: FeaturedDish;
  index?: number;
  quantity: number;
  onPress: () => void;
  onAdd: () => void;
}

export function QuickPickCard({
  dish,
  index = 0,
  quantity,
  onPress,
  onAdd,
}: QuickPickCardProps) {
  return (
    <Animated.View
      entering={FadeInRight.delay(Math.min(index, 6) * 55)
        .duration(340)
        .springify()}>
      <AnimatedPressable
        style={[styles.card, Shadows.card]}
        onPress={onPress}
        scaleTo={0.96}>
        <View style={styles.imageWrap}>
          <Image
            source={dish.image_url ? { uri: dish.image_url } : undefined}
            style={styles.image}
            contentFit="cover"
          />
          <LinearGradient
            colors={[...Gradients.imageScrim]}
            style={styles.scrim}
          />

          <View style={styles.priceBadge}>
            <Text style={styles.priceText}>Rs.{Math.round(dish.price)}</Text>
          </View>

          <View
            style={[
              styles.vegBadge,
              dish.is_veg ? styles.vegBorder : styles.nonVegBorder,
            ]}>
            <View
              style={[
                styles.vegDot,
                dish.is_veg ? styles.vegFill : styles.nonVegFill,
              ]}
            />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={1}>
            {dish.name}
          </Text>
          <Text style={styles.restaurant} numberOfLines={1}>
            {dish.restaurant_name}
          </Text>

          <AnimatedPressable
            style={[styles.addBtn, quantity > 0 && styles.addedBtn]}
            onPress={onAdd}
            scaleTo={0.92}>
            <Ionicons
              name={quantity > 0 ? 'checkmark' : 'add'}
              size={14}
              color={quantity > 0 ? '#FFFFFF' : Colors.primaryDark}
            />
            <Text
              style={[styles.addBtnText, quantity > 0 && styles.addedBtnText]}>
              {quantity > 0 ? `Added (${quantity})` : 'Quick Add'}
            </Text>
          </AnimatedPressable>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 168,
    backgroundColor: Colors.card,
    borderRadius: 18,
    overflow: 'hidden',
  },
  imageWrap: {
    width: '100%',
    height: 112,
    backgroundColor: Colors.surface,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
  },
  priceBadge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  priceText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  vegBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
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
  body: {
    padding: 10,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  restaurant: {
    fontSize: 11,
    color: Colors.muted,
    marginBottom: 4,
  },
  addBtn: {
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  addedBtn: {
    backgroundColor: Colors.primary,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  addedBtnText: {
    color: '#FFFFFF',
  },
});
