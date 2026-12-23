import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { MenuItemCard } from '@/components/MenuItemCard';
import { RestaurantCard } from '@/components/RestaurantCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SearchBar } from '@/components/SearchBar';
import { queryKeys, searchRestaurantsAndDishes } from '@/lib/queries';
import type { MenuItem, Restaurant } from '@/types';

type SearchSection =
  | { title: 'Restaurants'; kind: 'restaurant'; data: Restaurant[] }
  | { title: 'Dishes'; kind: 'dish'; data: MenuItem[] };

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const hasSearchTerm = debouncedQuery.length >= 2;

  const searchQuery = useQuery({
    queryKey: queryKeys.search(debouncedQuery),
    queryFn: () => searchRestaurantsAndDishes(debouncedQuery),
    enabled: hasSearchTerm,
  });

  const sections: SearchSection[] = [];
  if (searchQuery.data) {
    if (searchQuery.data.restaurants.length > 0) {
      sections.push({
        title: 'Restaurants',
        kind: 'restaurant',
        data: searchQuery.data.restaurants,
      });
    }
    if (searchQuery.data.dishes.length > 0) {
      sections.push({
        title: 'Dishes',
        kind: 'dish',
        data: searchQuery.data.dishes,
      });
    }
  }

  const renderResults = () => {
    if (!hasSearchTerm) {
      return (
        <EmptyState
          iconName="search-outline"
          message="Type at least 2 characters to search restaurants and dishes."
        />
      );
    }

    if (searchQuery.isLoading) {
      return <LoadingSkeleton count={3} />;
    }

    if (searchQuery.isError) {
      return (
        <EmptyState
          iconName="alert-circle-outline"
          message="Could not search right now. Please try again."
          actionLabel="Retry"
          onAction={() => void searchQuery.refetch()}
        />
      );
    }

    if (sections.length === 0) {
      return (
        <EmptyState
          iconName="search-outline"
          message={`No restaurants or dishes matched "${debouncedQuery}".`}
          actionLabel="Clear Search"
          onAction={() => setQuery('')}
        />
      );
    }

    return (
      <SectionList<Restaurant | MenuItem, SearchSection>
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{section.title}</Text>
        )}
        renderItem={({ item, section }) => {
          if (section.kind === 'restaurant') {
            return (
              <RestaurantCard
                restaurant={item as Restaurant}
                onPress={(id) =>
                  router.push({ pathname: '/restaurant/[id]', params: { id } })
                }
              />
            );
          }

          const dish = item as MenuItem;
          return (
            <MenuItemCard
              item={dish}
              onPress={(selected) =>
                router.push({
                  pathname: '/restaurant/[id]',
                  params: { id: selected.restaurant_id },
                })
              }
            />
          );
        }}
      />
    );
  };

  return (
    <ScreenContainer
      style={styles.screen}
      edges={['bottom', 'left', 'right']}>
      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search restaurants or dishes..."
        autoFocus
      />
      <View style={styles.resultsWrap}>{renderResults()}</View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: 16,
  },
  resultsWrap: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
    marginTop: 8,
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 24,
  },
  separator: {
    height: 12,
  },
});
