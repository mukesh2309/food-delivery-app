import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Restaurant } from '@/types';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: (id: string) => void;
}

export function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  const isFreeDelivery = restaurant.delivery_fee === 0;
  const formattedFee = isFreeDelivery
    ? 'FREE delivery'
    : `Rs.${Math.round(restaurant.delivery_fee)} delivery`;

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress(restaurant.id)}>
      <Image
        source={restaurant.image_url ? { uri: restaurant.image_url } : undefined}
        style={styles.image}
        contentFit="cover"
      />

      <View style={styles.headerRow}>
        <Text style={styles.name} numberOfLines={1}>
          {restaurant.name}
        </Text>

        <View style={styles.ratingPill}>
          <Ionicons name="star" size={12} color="#FFFFFF" />
          <Text style={styles.ratingText}>
            {Number(restaurant.rating).toFixed(1)}
          </Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color="#667085" />
          <Text style={styles.metaText}>{restaurant.delivery_time}</Text>
        </View>
        <Text style={styles.separator}>•</Text>
        <Text style={isFreeDelivery ? styles.freeDeliveryText : styles.metaText}>
          {formattedFee}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: '#EAECF0',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
  ratingPill: {
    backgroundColor: '#067647',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#667085',
  },
  freeDeliveryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#067647',
  },
  separator: {
    fontSize: 12,
    color: '#667085',
  },
});
