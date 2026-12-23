import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { FloatingCartBar } from '@/components/FloatingCartBar';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { MenuItemCard } from '@/components/MenuItemCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  fetchMenuItemsByRestaurant,
  fetchRestaurantById,
  queryKeys,
} from '@/lib/queries';
import { useCartStore } from '@/store/cartStore';
import type { MenuItem } from '@/types';

function MenuSeparator() {
  return <View style={styles.separator} />;
}

export default function RestaurantDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const restaurantId = typeof id === 'string' ? id : '';

  const cartItems = useCartStore((state) => state.items);
  const cartRestaurantId = useCartStore((state) => state.restaurantId);
  const totalCartItems = useCartStore((state) => state.getTotalItems());
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);

  const restaurantQuery = useQuery({
    queryKey: queryKeys.restaurant(restaurantId),
    queryFn: () => fetchRestaurantById(restaurantId),
    enabled: Boolean(restaurantId),
  });

  const menuQuery = useQuery({
    queryKey: queryKeys.menuItems(restaurantId),
    queryFn: () => fetchMenuItemsByRestaurant(restaurantId),
    enabled: Boolean(restaurantId),
  });

  const handleRefresh = () => {
    void restaurantQuery.refetch();
    void menuQuery.refetch();
  };

  const handleAddItem = (menuItem: MenuItem) => {
    const hasDifferentRestaurant =
      Boolean(cartRestaurantId) &&
      cartRestaurantId !== menuItem.restaurant_id &&
      cartItems.length > 0;

    if (!hasDifferentRestaurant) {
      addItem(menuItem);
      return;
    }

    const message =
      'Your cart has items from another restaurant. Clear your cart and add this item?';

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(message)) {
        clearCart();
        addItem(menuItem);
      }
      return;
    }

    Alert.alert('Replace cart items?', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Replace Cart',
        style: 'destructive',
        onPress: () => {
          clearCart();
          addItem(menuItem);
        },
      },
    ]);
  };

  const getItemQuantity = (menuItemId: string): number =>
    cartItems.find((entry) => entry.menuItem.id === menuItemId)?.quantity ?? 0;

  if (restaurantQuery.isLoading || menuQuery.isLoading) {
    return (
      <ScreenContainer
        style={styles.screen}
        edges={['bottom', 'left', 'right']}>
        <LoadingSkeleton count={3} />
      </ScreenContainer>
    );
  }

  if (restaurantQuery.isError || menuQuery.isError) {
    return (
      <ScreenContainer
        style={styles.centered}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="alert-circle-outline"
          message="Could not load restaurant menu right now. Please try again."
          actionLabel="Retry"
          onAction={handleRefresh}
        />
      </ScreenContainer>
    );
  }

  const restaurant = restaurantQuery.data;
  const menuItems = menuQuery.data ?? [];

  if (!restaurant) {
    return (
      <ScreenContainer
        style={styles.centered}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="restaurant-outline"
          message="Restaurant not found."
          actionLabel="Back to Home"
          onAction={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  const isFreeDelivery = restaurant.delivery_fee === 0;
  const deliveryLabel = isFreeDelivery
    ? 'FREE delivery'
    : `Rs.${Math.round(restaurant.delivery_fee)} delivery`;

  return (
    <ScreenContainer
      style={styles.screen}
      edges={['bottom', 'left', 'right']}>
      <FlatList<MenuItem>
        data={menuItems}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshing={restaurantQuery.isRefetching || menuQuery.isRefetching}
        onRefresh={handleRefresh}
        ItemSeparatorComponent={MenuSeparator}
        contentContainerStyle={[
          styles.listContent,
          totalCartItems > 0 && styles.listWithCartBar,
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <Image
              source={
                restaurant.image_url ? { uri: restaurant.image_url } : undefined
              }
              style={styles.heroImage}
              contentFit="cover"
            />

            <View style={styles.titleRow}>
              <Text style={styles.name}>{restaurant.name}</Text>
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
              <Text style={styles.dot}>•</Text>
              <Text
                style={
                  isFreeDelivery ? styles.freeDeliveryText : styles.metaText
                }>
                {deliveryLabel}
              </Text>
            </View>

            <Text style={styles.menuHeading}>Menu</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            iconName="fast-food-outline"
            message="No dishes added to this restaurant yet."
            actionLabel="Back to Home"
            onAction={() => router.replace('/')}
          />
        }
        renderItem={({ item }) => {
          const quantity = getItemQuantity(item.id);
          return (
            <MenuItemCard
              item={item}
              quantity={quantity}
              onAdd={handleAddItem}
              onIncrement={(selected) =>
                updateQuantity(selected.id, quantity + 1)
              }
              onDecrement={(selected) =>
                updateQuantity(selected.id, quantity - 1)
              }
            />
          );
        }}
      />

      <FloatingCartBar bottomOffset={Math.max(insets.bottom, 16)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: 12,
  },
  centered: {
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 24,
  },
  listWithCartBar: {
    paddingBottom: 96,
  },
  header: {
    gap: 12,
    marginBottom: 16,
  },
  heroImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: '#EAECF0',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    flex: 1,
    fontSize: 22,
    fontWeight: '700',
    color: '#101828',
  },
  ratingPill: {
    backgroundColor: '#067647',
    borderRadius: 999,
    paddingHorizontal: 10,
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
    fontSize: 13,
    color: '#667085',
  },
  dot: {
    fontSize: 13,
    color: '#667085',
  },
  freeDeliveryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#067647',
  },
  menuHeading: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
    marginTop: 8,
  },
  separator: {
    height: 12,
  },
});
