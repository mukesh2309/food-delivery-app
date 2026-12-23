import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { QuickPickCard } from '@/components/QuickPickCard';
import { RestaurantCard } from '@/components/RestaurantCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SearchBar } from '@/components/SearchBar';
import {
  type FeaturedDish,
  fetchCategories,
  fetchFeaturedDishes,
  fetchRestaurants,
  queryKeys,
} from '@/lib/queries';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Colors, Gradients, Shadows } from '@/lib/theme';
import { useCartStore } from '@/store/cartStore';
import type { Category, Restaurant } from '@/types';

const ALL_CATEGORY: Category = {
  id: 'all',
  name: 'All',
  image_url: null,
};

type QuickFilter = 'all' | 'free_delivery' | 'top_rated';

function CardSeparator() {
  return <View style={styles.cardSeparator} />;
}

function ChipSeparator() {
  return <View style={styles.chipSeparator} />;
}

export default function HomeScreen() {
  const router = useRouter();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const cartItems = useCartStore((state) => state.items);
  const cartRestaurantId = useCartStore((state) => state.restaurantId);
  const addItem = useCartStore((state) => state.addItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.value = withRepeat(withTiming(-6, { duration: 1400 }), -1, true);
  }, [floatY]);

  const floatingIconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
  });

  const restaurantsQuery = useQuery({
    queryKey: queryKeys.restaurants(selectedCategoryId),
    queryFn: () => fetchRestaurants(selectedCategoryId),
  });

  const featuredQuery = useQuery({
    queryKey: queryKeys.featuredDishes,
    queryFn: fetchFeaturedDishes,
  });

  const categoryItems: Category[] = [
    ALL_CATEGORY,
    ...(categoriesQuery.data ?? []),
  ];

  const rawRestaurants = restaurantsQuery.data ?? [];
  const restaurants = rawRestaurants.filter((item) => {
    if (quickFilter === 'free_delivery') return item.delivery_fee === 0;
    if (quickFilter === 'top_rated') return Number(item.rating) >= 4.5;
    return true;
  });

  const featuredDishes = featuredQuery.data ?? [];
  const isInitialLoading = restaurantsQuery.isLoading;
  const isRefreshing =
    restaurantsQuery.isRefetching ||
    categoriesQuery.isRefetching ||
    featuredQuery.isRefetching;

  const handleRefresh = () => {
    void categoriesQuery.refetch();
    void restaurantsQuery.refetch();
    void featuredQuery.refetch();
  };

  const handleCategoryPress = (categoryId: string) => {
    if (categoryId === 'all') {
      setSelectedCategoryId(null);
      return;
    }
    setSelectedCategoryId((prev) => (prev === categoryId ? null : categoryId));
  };

  const handleRestaurantPress = (id: string) => {
    router.push({ pathname: '/restaurant/[id]', params: { id } });
  };

  const handleQuickAddDish = (dish: FeaturedDish) => {
    const hasDifferentRestaurant =
      Boolean(cartRestaurantId) &&
      cartRestaurantId !== dish.restaurant_id &&
      cartItems.length > 0;

    if (!hasDifferentRestaurant) {
      addItem(dish);
      return;
    }

    const message =
      'Your cart has items from another restaurant. Clear your cart and add this item?';

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(message)) {
        clearCart();
        addItem(dish);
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
          addItem(dish);
        },
      },
    ]);
  };

  const getDishQty = (dishId: string) =>
    cartItems.find((entry) => entry.menuItem.id === dishId)?.quantity ?? 0;

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <Animated.View entering={FadeIn.duration(380)}>
        <LinearGradient
          colors={[...Gradients.promo]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.promoBanner, Shadows.brand]}>
          <View style={styles.decorCircleLarge} />
          <View style={styles.decorCircleSmall} />

          <View style={styles.promoTextWrap}>
            <View style={styles.promoTag}>
              <Ionicons name="sparkles" size={12} color={Colors.primaryDark} />
              <Text style={styles.promoTagText}>HOT DEAL</Text>
            </View>
            <Text style={styles.promoTitle}>FREE DELIVERY above Rs.299</Text>
            <Text style={styles.promoSubtitle}>
              Hot meals from top kitchens in 20–30 mins
            </Text>
          </View>

          <Animated.View style={[styles.promoIconBox, floatingIconStyle]}>
            <Ionicons name="flame" size={30} color="#FFFFFF" />
          </Animated.View>
        </LinearGradient>
      </Animated.View>

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>What are you craving?</Text>
        <FlatList<Category>
          horizontal
          data={categoryItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CategoryChip
              variant="tile"
              label={item.name}
              imageUrl={item.image_url}
              selected={
                item.id === 'all'
                  ? selectedCategoryId === null
                  : selectedCategoryId === item.id
              }
              onPress={() => handleCategoryPress(item.id)}
            />
          )}
          ItemSeparatorComponent={ChipSeparator}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
        />
      </View>

      {featuredDishes.length > 0 ? (
        <View style={styles.categoriesSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Trending dishes</Text>
            <Text style={styles.sectionHint}>1-tap add</Text>
          </View>
          <FlatList<FeaturedDish>
            horizontal
            data={featuredDishes}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            ItemSeparatorComponent={ChipSeparator}
            contentContainerStyle={styles.chipsContent}
            renderItem={({ item, index }) => (
              <QuickPickCard
                dish={item}
                index={index}
                quantity={getDishQty(item.id)}
                onPress={() => handleRestaurantPress(item.restaurant_id)}
                onAdd={() => handleQuickAddDish(item)}
              />
            )}
          />
        </View>
      ) : null}

      <View style={styles.filterSection}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Popular near you</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {restaurants.length}{' '}
              {restaurants.length === 1 ? 'kitchen' : 'kitchens'}
            </Text>
          </View>
        </View>

        <View style={styles.filterRow}>
          <CategoryChip
            label="All"
            selected={quickFilter === 'all'}
            onPress={() => setQuickFilter('all')}
          />
          <CategoryChip
            label="Free Delivery"
            selected={quickFilter === 'free_delivery'}
            onPress={() =>
              setQuickFilter((prev) =>
                prev === 'free_delivery' ? 'all' : 'free_delivery'
              )
            }
          />
          <CategoryChip
            label="Rated 4.5+"
            selected={quickFilter === 'top_rated'}
            onPress={() =>
              setQuickFilter((prev) =>
                prev === 'top_rated' ? 'all' : 'top_rated'
              )
            }
          />
        </View>
      </View>
    </View>
  );

  const renderEmptyOrState = () => {
    if (isInitialLoading) {
      return <LoadingSkeleton count={3} />;
    }

    if (restaurantsQuery.isError) {
      return (
        <EmptyState
          iconName="alert-circle-outline"
          message="Could not load restaurants right now. Please try again."
          actionLabel="Retry"
          onAction={handleRefresh}
        />
      );
    }

    const hasActiveFilter = Boolean(selectedCategoryId) || quickFilter !== 'all';

    return (
      <EmptyState
        iconName="restaurant-outline"
        message={
          hasActiveFilter
            ? 'No kitchens matched your selected filters.'
            : 'No restaurants available right now.'
        }
        actionLabel={hasActiveFilter ? 'Reset Filters' : 'Refresh'}
        onAction={
          hasActiveFilter
            ? () => {
                setSelectedCategoryId(null);
                setQuickFilter('all');
              }
            : handleRefresh
        }
      />
    );
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.locationHeader}>
        <LinearGradient
          colors={[...Gradients.brand]}
          style={[styles.locationIcon, Shadows.brand]}>
          <Ionicons name="location" size={20} color="#FFFFFF" />
        </LinearGradient>

        <View style={styles.locationTextWrap}>
          <Text style={styles.locationCaption}>Delivering to</Text>
          <View style={styles.locationRow}>
            <Text style={styles.locationTitle} numberOfLines={1}>
              Indiranagar, Bengaluru
            </Text>
            <Ionicons name="chevron-down" size={16} color={Colors.muted} />
          </View>
        </View>

        {!isSupabaseConfigured ? (
          <AnimatedPressable
            style={[styles.demoPill, Shadows.subtle]}
            onPress={() => router.push('/profile')}
            scaleTo={0.94}>
            <View style={styles.demoDot} />
            <Text style={styles.demoPillText}>Demo</Text>
          </AnimatedPressable>
        ) : null}
      </View>

      <SearchBar
        placeholder="Search biryani, pizza, burgers..."
        onPress={() => router.push('/search')}
      />

      <FlatList<Restaurant>
        data={isInitialLoading || restaurantsQuery.isError ? [] : restaurants}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <RestaurantCard
            restaurant={item}
            index={index}
            onPress={handleRestaurantPress}
          />
        )}
        ListHeaderComponent={renderListHeader()}
        ListEmptyComponent={renderEmptyOrState()}
        ItemSeparatorComponent={CardSeparator}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationTextWrap: {
    flex: 1,
    gap: 2,
  },
  locationCaption: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  demoPill: {
    backgroundColor: Colors.card,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  demoDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.primary,
  },
  demoPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  listHeader: {
    gap: 20,
    marginBottom: 14,
  },
  promoBanner: {
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    right: -20,
    top: -36,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    right: 64,
    bottom: -30,
  },
  promoTextWrap: {
    flex: 1,
    gap: 4,
  },
  promoTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  promoTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primaryDark,
    letterSpacing: 0.4,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  promoSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.92,
  },
  promoIconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesSection: {
    gap: 12,
  },
  filterSection: {
    gap: 12,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipsContent: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  sectionHint: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  countBadge: {
    backgroundColor: Colors.surface,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
  },
  listContent: {
    paddingBottom: 104,
  },
  cardSeparator: {
    height: 14,
  },
  chipSeparator: {
    width: 12,
  },
});
