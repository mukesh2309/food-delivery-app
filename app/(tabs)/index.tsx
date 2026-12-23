import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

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
      <View style={styles.promoBanner}>
        <View style={styles.promoTextWrap}>
          <View style={styles.promoTag}>
            <Ionicons name="sparkles" size={12} color="#C2410C" />
            <Text style={styles.promoTagText}>LIMITED OFFER</Text>
          </View>
          <Text style={styles.promoTitle}>FREE DELIVERY above Rs.299</Text>
          <Text style={styles.promoSubtitle}>
            Fresh food delivered fast from top local kitchens
          </Text>
        </View>
        <View style={styles.promoIconBox}>
          <Ionicons name="fast-food" size={28} color="#FFFFFF" />
        </View>
      </View>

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
        />
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Popular Restaurants</Text>
        <Text style={styles.countText}>
          {restaurants.length}{' '}
          {restaurants.length === 1 ? 'place' : 'places'}
        </Text>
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
        <View style={styles.locationIcon}>
          <Ionicons name="location" size={20} color="#F97316" />
        </View>
        <View style={styles.locationTextWrap}>
          <Text style={styles.locationCaption}>Delivering to</Text>
          <Text style={styles.locationTitle} numberOfLines={1}>
            Indiranagar, Bengaluru
          </Text>
        </View>
        {!isSupabaseConfigured ? (
          <View style={styles.demoPill}>
            <Text style={styles.demoPillText}>Demo</Text>
          </View>
        ) : null}
      </View>

      <SearchBar
        placeholder="Search restaurants and dishes"
        onPress={() => router.push('/search')}
      />

      <FlatList<Restaurant>
        data={isInitialLoading || restaurantsQuery.isError ? [] : restaurants}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RestaurantCard restaurant={item} onPress={handleRestaurantPress} />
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
    gap: 12,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  locationIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationTextWrap: {
    flex: 1,
    gap: 4,
  },
  locationCaption: {
    fontSize: 12,
    color: '#667085',
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
  demoPill: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  demoPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C2410C',
  },
  listHeader: {
    gap: 16,
    marginBottom: 12,
  },
  promoBanner: {
    backgroundColor: '#F97316',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  promoTextWrap: {
    flex: 1,
    gap: 4,
  },
  promoTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  promoTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#C2410C',
  },
  promoTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  promoSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.92,
  },
  promoIconBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#C2410C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesSection: {
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  countText: {
    fontSize: 12,
    color: '#667085',
  },
  listContent: {
    paddingBottom: 96,
  },
  cardSeparator: {
    height: 12,
  },
  chipSeparator: {
    width: 8,
  },
});
