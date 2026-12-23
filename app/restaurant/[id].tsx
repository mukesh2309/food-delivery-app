import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryChip } from '@/components/CategoryChip';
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
import { Colors, Gradients, Shadows } from '@/lib/theme';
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

  const [vegOnly, setVegOnly] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const heroParallaxStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [-120, 0],
      [1.22, 1],
      Extrapolation.CLAMP
    );
    const translateY = interpolate(
      scrollY.value,
      [0, 220],
      [0, 48],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ translateY }, { scale }],
    };
  });

  const stickyBarStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [130, 190],
      [0, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity,
      pointerEvents: opacity > 0.5 ? 'auto' : 'none',
    };
  });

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
  const allMenuItems = menuQuery.data ?? [];
  const menuItems = vegOnly
    ? allMenuItems.filter((item) => item.is_veg)
    : allMenuItems;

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
      <Animated.View style={[styles.stickyBar, Shadows.subtle, stickyBarStyle]}>
        <Text style={styles.stickyTitle} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <View style={styles.ratingPill}>
          <Ionicons name="star" size={11} color="#FFFFFF" />
          <Text style={styles.ratingText}>
            {Number(restaurant.rating).toFixed(1)}
          </Text>
        </View>
      </Animated.View>

      <Animated.FlatList<MenuItem>
        data={menuItems}
        keyExtractor={(item) => item.id}
        onScroll={onScroll}
        scrollEventThrottle={16}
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
            <View style={[styles.heroCard, Shadows.card]}>
              <Animated.View style={[styles.heroImageWrap, heroParallaxStyle]}>
                <Image
                  source={
                    restaurant.image_url
                      ? { uri: restaurant.image_url }
                      : undefined
                  }
                  style={styles.heroImage}
                  contentFit="cover"
                />
              </Animated.View>

              <LinearGradient
                colors={[...Gradients.imageScrim]}
                style={styles.heroScrim}
              />

              <View style={styles.heroOverlay}>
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
                  <View style={styles.metaPill}>
                    <Ionicons name="time" size={13} color="#FFFFFF" />
                    <Text style={styles.metaPillText}>
                      {restaurant.delivery_time}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.metaPill,
                      isFreeDelivery && styles.freeMetaPill,
                    ]}>
                    <Ionicons name="bicycle" size={13} color="#FFFFFF" />
                    <Text style={styles.metaPillText}>{deliveryLabel}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.menuHeaderRow}>
              <View>
                <Text style={styles.menuHeading}>Recommended Menu</Text>
                <Text style={styles.menuCount}>
                  {menuItems.length}{' '}
                  {menuItems.length === 1 ? 'dish' : 'dishes'}
                </Text>
              </View>

              <View style={styles.vegFilterRow}>
                <CategoryChip
                  label="All"
                  selected={!vegOnly}
                  onPress={() => setVegOnly(false)}
                />
                <CategoryChip
                  label="Veg Only"
                  selected={vegOnly}
                  onPress={() => setVegOnly((prev) => !prev)}
                />
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            iconName="fast-food-outline"
            message={
              vegOnly
                ? 'No vegetarian dishes found in this restaurant.'
                : 'No dishes added to this restaurant yet.'
            }
            actionLabel={vegOnly ? 'Show All Dishes' : 'Back to Home'}
            onAction={
              vegOnly ? () => setVegOnly(false) : () => router.replace('/')
            }
          />
        }
        renderItem={({ item, index }) => {
          const quantity = getItemQuantity(item.id);
          return (
            <MenuItemCard
              item={item}
              index={index}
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
    paddingTop: 4,
    position: 'relative',
  },
  centered: {
    justifyContent: 'center',
  },
  stickyBar: {
    position: 'absolute',
    top: 6,
    left: 16,
    right: 16,
    zIndex: 10,
    backgroundColor: Colors.card,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stickyTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  listContent: {
    paddingBottom: 24,
  },
  listWithCartBar: {
    paddingBottom: 104,
  },
  header: {
    gap: 16,
    marginBottom: 14,
  },
  heroCard: {
    borderRadius: 22,
    overflow: 'hidden',
    height: 224,
    backgroundColor: Colors.surface,
    position: 'relative',
  },
  heroImageWrap: {
    width: '100%',
    height: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
  },
  heroOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    gap: 10,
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
    fontWeight: '800',
    color: '#FFFFFF',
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  freeMetaPill: {
    backgroundColor: Colors.success,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  menuHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  menuHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  menuCount: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
  },
  vegFilterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  separator: {
    height: 12,
  },
});
