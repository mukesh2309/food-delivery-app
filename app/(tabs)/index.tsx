import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { RestaurantCard } from '@/components/RestaurantCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SearchBar } from '@/components/SearchBar';
import {
  fetchCategories,
  fetchRestaurants,
  queryKeys,
} from '@/lib/queries';
import { isSupabaseConfigured } from '@/lib/supabase';
import { Colors, Gradients, Shadows } from '@/lib/theme';
import type { Category, Restaurant } from '@/types';

const ALL_CATEGORY: Category = {
  id: 'all',
  name: 'All',
  image_url: null,
};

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

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: fetchCategories,
  });

  const restaurantsQuery = useQuery({
    queryKey: queryKeys.restaurants(selectedCategoryId),
    queryFn: () => fetchRestaurants(selectedCategoryId),
  });

  const categoryItems: Category[] = [
    ALL_CATEGORY,
    ...(categoriesQuery.data ?? []),
  ];

  const restaurants = restaurantsQuery.data ?? [];
  const isInitialLoading = restaurantsQuery.isLoading;
  const isRefreshing =
    restaurantsQuery.isRefetching || categoriesQuery.isRefetching;

  const handleRefresh = () => {
    void categoriesQuery.refetch();
    void restaurantsQuery.refetch();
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

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <Animated.View entering={FadeIn.duration(350)}>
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

          <View style={styles.promoIconBox}>
            <Ionicons name="flame" size={28} color="#FFFFFF" />
          </View>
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

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Popular near you</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {restaurants.length}{' '}
            {restaurants.length === 1 ? 'kitchen' : 'kitchens'}
          </Text>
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

    return (
      <EmptyState
        iconName="restaurant-outline"
        message={
          selectedCategoryId
            ? 'No restaurants found in this category.'
            : 'No restaurants available right now.'
        }
        actionLabel={selectedCategoryId ? 'Show All' : 'Refresh'}
        onAction={
          selectedCategoryId
            ? () => setSelectedCategoryId(null)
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
    gap: 18,
    marginBottom: 14,
  },
  promoBanner: {
    borderRadius: 20,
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
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    right: -20,
    top: -36,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    right: 60,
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
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesSection: {
    gap: 12,
  },
  chipsContent: {
    paddingVertical: 4,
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
    width: 10,
  },
});
