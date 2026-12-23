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

  const renderContent = () => {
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

    if (restaurants.length === 0) {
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
    }

    return (
      <FlatList<Restaurant>
        data={restaurants}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RestaurantCard restaurant={item} onPress={handleRestaurantPress} />
        )}
        ItemSeparatorComponent={CardSeparator}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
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
            Current Location
          </Text>
        </View>
      </View>

      <SearchBar
        placeholder="Search restaurants and dishes"
        onPress={() => router.push('/search')}
      />

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Categories</Text>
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

      <View style={styles.restaurantsSection}>
        <Text style={styles.sectionTitle}>Popular Restaurants</Text>
        <View style={styles.listWrapper}>{renderContent()}</View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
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
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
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
  categoriesSection: {
    gap: 12,
  },
  restaurantsSection: {
    flex: 1,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  listWrapper: {
    flex: 1,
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
