import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Colors, Gradients, Shadows } from '@/lib/theme';
import type { Restaurant } from '@/types';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: (id: string) => void;
  index?: number;
}

export function RestaurantCard({
  restaurant,
  onPress,
  index = 0,
}: RestaurantCardProps) {
  const isFreeDelivery = restaurant.delivery_fee === 0;
  const formattedFee = isFreeDelivery
    ? 'FREE DELIVERY'
    : `Rs.${Math.round(restaurant.delivery_fee)} delivery`;

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 6) * 55)
        .duration(360)
        .springify()}>
      <AnimatedPressable
        style={[styles.card, Shadows.card]}
        onPress={() => onPress(restaurant.id)}
        scaleTo={0.98}>
        <View style={styles.imageContainer}>
          <Image
            source={
              restaurant.image_url ? { uri: restaurant.image_url } : undefined
            }
            style={styles.image}
            contentFit="cover"
          />

          <LinearGradient
            colors={[...Gradients.imageScrim]}
            style={styles.scrim}
          />

          <View
            style={[
              styles.topBadge,
              isFreeDelivery ? styles.freeBadge : styles.feeBadge,
            ]}>
            <Text style={styles.topBadgeText}>{formattedFee}</Text>
          </View>

          <View style={styles.bottomOverlay}>
            <View style={styles.timePill}>
              <Ionicons name="time" size={12} color="#FFFFFF" />
              <Text style={styles.timeText}>{restaurant.delivery_time}</Text>
            </View>

            <View style={styles.ratingPill}>
              <Ionicons name="star" size={12} color="#FFFFFF" />
              <Text style={styles.ratingText}>
                {Number(restaurant.rating).toFixed(1)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {restaurant.name}
            </Text>
            <Text style={styles.subtitle}>
              Freshly prepared • Fast doorstep delivery
            </Text>
          </View>

          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
          </View>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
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
    height: '58%',
  },
  topBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  freeBadge: {
    backgroundColor: Colors.success,
  },
  feeBadge: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
  },
  topBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  bottomOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timePill: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  ratingPill: {
    backgroundColor: Colors.success,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  footer: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.muted,
  },
  arrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
