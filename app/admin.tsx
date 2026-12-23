import { useMutation, useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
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
import { Colors, Gradients, Shadows } from '@/lib/theme';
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
      <View style={[styles.tabSwitch, Shadows.subtle]}>
        <Pressable
          style={styles.tabPressable}
          onPress={() => setActiveTab('orders')}>
          {activeTab === 'orders' ? (
            <LinearGradient
              colors={[...Gradients.brand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.tabPill}>
              <Text style={styles.tabLabelActive}>
                Orders ({orders.length})
              </Text>
            </LinearGradient>
          ) : (
            <View style={styles.tabPill}>
              <Text style={styles.tabLabel}>Orders ({orders.length})</Text>
            </View>
          )}
        </Pressable>

        <Pressable
          style={styles.tabPressable}
          onPress={() => setActiveTab('add_food')}>
          {activeTab === 'add_food' ? (
            <LinearGradient
              colors={[...Gradients.brand]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.tabPill}>
              <Text style={styles.tabLabelActive}>Add Food</Text>
            </LinearGradient>
          ) : (
            <View style={styles.tabPill}>
              <Text style={styles.tabLabel}>Add Food</Text>
            </View>
          )}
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
              renderItem={({ item, index }) => (
                <AdminOrderCard
                  order={item}
                  index={index}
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
                  contentContainerStyle={styles.chipsContent}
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
                  style={[
                    styles.vegOption,
                    Shadows.subtle,
                    isVeg && styles.vegOptionSelected,
                  ]}
                  onPress={() => setIsVeg(true)}>
                  <View style={[styles.dot, styles.vegDot]} />
                  <Text style={styles.vegLabel}>Veg</Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.vegOption,
                    Shadows.subtle,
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
    gap: 14,
  },
  flex: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
  },
  tabSwitch: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 4,
    gap: 4,
  },
  tabPressable: {
    flex: 1,
  },
  tabPill: {
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.muted,
  },
  tabLabelActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  errorBanner: {
    backgroundColor: Colors.errorSoft,
    borderRadius: 14,
    padding: 12,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.error,
  },
  successBanner: {
    backgroundColor: Colors.successSoft,
    borderRadius: 14,
    padding: 12,
  },
  successBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.success,
  },
  listContent: {
    paddingBottom: 24,
  },
  formContent: {
    gap: 16,
    paddingBottom: 32,
  },
  chipsContent: {
    paddingVertical: 4,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  helperText: {
    fontSize: 13,
    color: Colors.muted,
  },
  fieldError: {
    fontSize: 12,
    color: Colors.error,
  },
  vegRow: {
    flexDirection: 'row',
    gap: 12,
  },
  vegOption: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: Colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  vegOptionSelected: {
    backgroundColor: Colors.successSoft,
  },
  nonVegOptionSelected: {
    backgroundColor: Colors.errorSoft,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  vegDot: {
    backgroundColor: Colors.success,
  },
  nonVegDot: {
    backgroundColor: Colors.error,
  },
  vegLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  separator: {
    height: 14,
  },
  chipSeparator: {
    width: 8,
  },
});
