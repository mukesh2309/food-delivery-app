import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AdminOrderCard } from '@/components/AdminOrderCard';
import { AppInput } from '@/components/AppInput';
import { CategoryChip } from '@/components/CategoryChip';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  type AdminOrderSummary,
  createMenuItem,
  fetchAllOrdersAdmin,
  fetchProfile,
  fetchRestaurants,
  queryKeys,
  updateOrderStatus,
} from '@/lib/queries';
import { queryClient } from '@/lib/queryClient';
import { useRequireAuth } from '@/lib/useAuth';
import { useDemoStore } from '@/store/demoStore';
import type { OrderStatus, Restaurant } from '@/types';

type AdminTab = 'orders' | 'add_food';

function OrderSeparator() {
  return <View style={styles.separator} />;
}

function ChipSeparator() {
  return <View style={styles.chipSeparator} />;
}

export default function AdminScreen() {
  const router = useRouter();
  const {
    session,
    user,
    isLoading: isAuthLoading,
    isDemoMode,
  } = useRequireAuth('/admin');
  const demoRole = useDemoStore((state) => state.profile.role);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Add Food form state
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [dishName, setDishName] = useState('');
  const [dishDescription, setDishDescription] = useState('');
  const [dishPrice, setDishPrice] = useState('');
  const [dishImageUrl, setDishImageUrl] = useState('');
  const [isVeg, setIsVeg] = useState(true);
  const [formErrors, setFormErrors] = useState<{
    restaurant?: string;
    name?: string;
    price?: string;
  }>({});
  const [foodSuccessMessage, setFoodSuccessMessage] = useState('');
  const [foodErrorMessage, setFoodErrorMessage] = useState('');

  const profileQuery = useQuery({
    queryKey: queryKeys.profile(user?.id ?? ''),
    queryFn: () => fetchProfile(user!.id),
    enabled: Boolean(user?.id),
  });

  const isAdmin = isDemoMode
    ? demoRole === 'admin'
    : profileQuery.data?.role === 'admin';

  const ordersQuery = useQuery({
    queryKey: queryKeys.adminOrders,
    queryFn: fetchAllOrdersAdmin,
    enabled: Boolean(session && isAdmin),
  });

  const restaurantsQuery = useQuery({
    queryKey: queryKeys.restaurants(null),
    queryFn: () => fetchRestaurants(null),
    enabled: Boolean(session && isAdmin),
  });

  useEffect(() => {
    const firstRestaurant = restaurantsQuery.data?.[0];
    if (!selectedRestaurantId && firstRestaurant) {
      setSelectedRestaurantId(firstRestaurant.id);
    }
  }, [restaurantsQuery.data, selectedRestaurantId]);

  const statusMutation = useMutation({
    mutationFn: ({
      orderId,
      nextStatus,
    }: {
      orderId: string;
      nextStatus: OrderStatus;
    }) => updateOrderStatus(orderId, nextStatus),
    onMutate: ({ orderId }) => {
      setActionError('');
      setUpdatingOrderId(orderId);
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminOrders });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.order(variables.orderId),
      });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: () => {
      setActionError(
        'Could not update order status. Check your admin RLS policy in Supabase.'
      );
    },
    onSettled: () => {
      setUpdatingOrderId(null);
    },
  });

  const createFoodMutation = useMutation({
    mutationFn: createMenuItem,
    onSuccess: (_created, variables) => {
      setFoodErrorMessage('');
      setFoodSuccessMessage(
        `"${variables.name}" added! Customers can now see and order it.`
      );
      setDishName('');
      setDishDescription('');
      setDishPrice('');
      setDishImageUrl('');
      void queryClient.invalidateQueries({
        queryKey: queryKeys.menuItems(variables.restaurantId),
      });
      void queryClient.invalidateQueries({ queryKey: ['search'] });
    },
    onError: () => {
      setFoodSuccessMessage('');
      setFoodErrorMessage(
        'Could not add dish. Make sure your Supabase RLS policy allows admin inserts on menu_items.'
      );
    },
  });

  const handleAdvanceStatus = (orderId: string, nextStatus: OrderStatus) => {
    statusMutation.mutate({ orderId, nextStatus });
  };

  const handleAddFoodSubmit = () => {
    setFoodSuccessMessage('');
    setFoodErrorMessage('');

    const errors: { restaurant?: string; name?: string; price?: string } = {};
    if (!selectedRestaurantId) {
      errors.restaurant = 'Select a restaurant first.';
    }
    if (dishName.trim().length < 2) {
      errors.name = 'Enter a dish name (at least 2 characters).';
    }
    const parsedPrice = Number(dishPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      errors.price = 'Enter a valid price in rupees (e.g. 249).';
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    createFoodMutation.mutate({
      restaurantId: selectedRestaurantId,
      name: dishName.trim(),
      description: dishDescription.trim() || null,
      price: Math.round(parsedPrice),
      imageUrl: dishImageUrl.trim() || null,
      isVeg,
    });
  };

  if (isAuthLoading || !session || (!isDemoMode && profileQuery.isLoading)) {
    return (
      <ScreenContainer
        style={styles.screen}
        edges={['bottom', 'left', 'right']}>
        <LoadingSkeleton count={3} />
      </ScreenContainer>
    );
  }

  if (!isAdmin) {
    return (
      <ScreenContainer
        style={styles.centered}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="lock-closed-outline"
          message="Admin access requires a profile with role = 'admin'."
          actionLabel="Back to Profile"
          onAction={() => router.replace('/profile')}
        />
      </ScreenContainer>
    );
  }

  const orders = ordersQuery.data ?? [];
  const restaurants = restaurantsQuery.data ?? [];

  return (
    <ScreenContainer
      style={styles.screen}
      edges={['bottom', 'left', 'right']}>
      <View style={styles.tabSwitch}>
        <Pressable
          style={[
            styles.tabPill,
            activeTab === 'orders' && styles.tabPillActive,
          ]}
          onPress={() => setActiveTab('orders')}>
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'orders' && styles.tabLabelActive,
            ]}>
            Orders ({orders.length})
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.tabPill,
            activeTab === 'add_food' && styles.tabPillActive,
          ]}
          onPress={() => setActiveTab('add_food')}>
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'add_food' && styles.tabLabelActive,
            ]}>
            Add Food
          </Text>
        </Pressable>
      </View>

      {activeTab === 'orders' ? (
        <>
          {actionError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{actionError}</Text>
            </View>
          ) : null}

          {ordersQuery.isLoading ? (
            <LoadingSkeleton count={3} />
          ) : ordersQuery.isError ? (
            <EmptyState
              iconName="alert-circle-outline"
              message="Could not load orders. Please try again."
              actionLabel="Retry"
              onAction={() => void ordersQuery.refetch()}
            />
          ) : orders.length === 0 ? (
            <EmptyState
              iconName="receipt-outline"
              message="No customer orders have been placed yet."
              actionLabel="Refresh"
              onAction={() => void ordersQuery.refetch()}
            />
          ) : (
            <FlatList<AdminOrderSummary>
              data={orders}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <AdminOrderCard
                  order={item}
                  isUpdating={updatingOrderId === item.id}
                  onAdvanceStatus={handleAdvanceStatus}
                />
              )}
              ItemSeparatorComponent={OrderSeparator}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              refreshing={ordersQuery.isRefetching}
              onRefresh={() => void ordersQuery.refetch()}
            />
          )}
        </>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {foodErrorMessage ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{foodErrorMessage}</Text>
              </View>
            ) : null}

            {foodSuccessMessage ? (
              <View style={styles.successBanner}>
                <Text style={styles.successBannerText}>
                  {foodSuccessMessage}
                </Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Select Restaurant</Text>
              {restaurants.length === 0 ? (
                <Text style={styles.helperText}>
                  No restaurants found. Seed your Supabase restaurants table
                  first.
                </Text>
              ) : (
                <FlatList<Restaurant>
                  horizontal
                  data={restaurants}
                  keyExtractor={(item) => item.id}
                  showsHorizontalScrollIndicator={false}
                  ItemSeparatorComponent={ChipSeparator}
                  renderItem={({ item }) => (
                    <CategoryChip
                      label={item.name}
                      selected={selectedRestaurantId === item.id}
                      onPress={() => {
                        setSelectedRestaurantId(item.id);
                        setFormErrors((prev) => ({
                          ...prev,
                          restaurant: undefined,
                        }));
                      }}
                    />
                  )}
                />
              )}
              {formErrors.restaurant ? (
                <Text style={styles.fieldError}>{formErrors.restaurant}</Text>
              ) : null}
            </View>

            <AppInput
              label="Dish Name"
              placeholder="e.g. Paneer Butter Masala"
              value={dishName}
              onChangeText={(text) => {
                setDishName(text);
                if (formErrors.name) {
                  setFormErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              error={formErrors.name}
            />

            <AppInput
              label="Description (optional)"
              placeholder="Rich tomato gravy with soft paneer"
              value={dishDescription}
              onChangeText={setDishDescription}
            />

            <AppInput
              label="Price (Rs.)"
              placeholder="249"
              value={dishPrice}
              onChangeText={(text) => {
                setDishPrice(text);
                if (formErrors.price) {
                  setFormErrors((prev) => ({ ...prev, price: undefined }));
                }
              }}
              keyboardType="number-pad"
              error={formErrors.price}
            />

            <AppInput
              label="Image URL (optional)"
              placeholder="https://images.unsplash.com/..."
              value={dishImageUrl}
              onChangeText={setDishImageUrl}
              autoCapitalize="none"
              keyboardType="url"
            />

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Dietary Type</Text>
              <View style={styles.vegRow}>
                <Pressable
                  style={[styles.vegOption, isVeg && styles.vegOptionSelected]}
                  onPress={() => setIsVeg(true)}>
                  <View style={[styles.dot, styles.vegDot]} />
                  <Text style={styles.vegLabel}>Veg</Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.vegOption,
                    !isVeg && styles.nonVegOptionSelected,
                  ]}
                  onPress={() => setIsVeg(false)}>
                  <View style={[styles.dot, styles.nonVegDot]} />
                  <Text style={styles.vegLabel}>Non-Veg</Text>
                </Pressable>
              </View>
            </View>

            <PrimaryButton
              title="Add Food Item"
              onPress={handleAddFoodSubmit}
              loading={createFoodMutation.isPending}
              disabled={restaurants.length === 0}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
  },
  tabSwitch: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: '#F97316',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667085',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },
  errorBanner: {
    backgroundColor: '#FEF3F2',
    borderWidth: 1,
    borderColor: '#B42318',
    borderRadius: 12,
    padding: 12,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#B42318',
  },
  successBanner: {
    backgroundColor: '#ECFDF3',
    borderWidth: 1,
    borderColor: '#067647',
    borderRadius: 12,
    padding: 12,
  },
  successBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#067647',
  },
  listContent: {
    paddingBottom: 24,
  },
  formContent: {
    gap: 16,
    paddingBottom: 32,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#101828',
  },
  helperText: {
    fontSize: 13,
    color: '#667085',
  },
  fieldError: {
    fontSize: 12,
    color: '#B42318',
  },
  vegRow: {
    flexDirection: 'row',
    gap: 12,
  },
  vegOption: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAECF0',
    backgroundColor: '#F9FAFB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  vegOptionSelected: {
    borderColor: '#067647',
    backgroundColor: '#ECFDF3',
  },
  nonVegOptionSelected: {
    borderColor: '#B42318',
    backgroundColor: '#FEF3F2',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  vegDot: {
    backgroundColor: '#067647',
  },
  nonVegDot: {
    backgroundColor: '#B42318',
  },
  vegLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#101828',
  },
  separator: {
    height: 12,
  },
  chipSeparator: {
    width: 8,
  },
});
