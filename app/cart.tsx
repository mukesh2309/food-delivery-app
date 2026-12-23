import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BillSummary } from '@/components/BillSummary';
import { CartItemRow } from '@/components/CartItemRow';
import { EmptyState } from '@/components/EmptyState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { fetchRestaurantById, queryKeys } from '@/lib/queries';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { type CartItem, useCartStore } from '@/store/cartStore';

const FREE_DELIVERY_THRESHOLD = 299;

function ItemSeparator() {
  return <View style={styles.itemSeparator} />;
}

export default function CartScreen() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(false);

  const items = useCartStore((state) => state.items);
  const restaurantId = useCartStore((state) => state.restaurantId);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);

  const restaurantQuery = useQuery({
    queryKey: queryKeys.restaurant(restaurantId ?? ''),
    queryFn: () => fetchRestaurantById(restaurantId!),
    enabled: Boolean(restaurantId) && items.length > 0,
  });

  const itemTotal = Math.round(getTotalPrice());
  const isFreeDelivery = itemTotal > FREE_DELIVERY_THRESHOLD;
  const amountForFreeDelivery = isFreeDelivery
    ? 0
    : FREE_DELIVERY_THRESHOLD + 1 - itemTotal;

  const restaurantDeliveryFee = restaurantQuery.data?.delivery_fee ?? 0;
  const deliveryFee = isFreeDelivery ? 0 : restaurantDeliveryFee;
  const gstAmount = Math.round(itemTotal * 0.05);
  const grandTotal = itemTotal + deliveryFee + gstAmount;

  const handleCheckout = async () => {
    if (isCheckingAuth) return;

    setIsCheckingAuth(true);
    try {
      if (!isSupabaseConfigured) {
        router.push({
          pathname: '/auth/login',
          params: { redirect: '/checkout' },
        });
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.push('/checkout');
      } else {
        router.push({
          pathname: '/auth/login',
          params: { redirect: '/checkout' },
        });
      }
    } catch {
      router.push({
        pathname: '/auth/login',
        params: { redirect: '/checkout' },
      });
    } finally {
      setIsCheckingAuth(false);
    }
  };

  if (items.length === 0) {
    return (
      <ScreenContainer
        style={styles.emptyContainer}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="cart-outline"
          message="Your cart is empty. Add items from a restaurant to order."
          actionLabel="Back to Home"
          onAction={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      style={styles.container}
      edges={['bottom', 'left', 'right']}>
      <View style={styles.topHeader}>
        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantLabel}>Ordering from</Text>
          <Text style={styles.restaurantName} numberOfLines={1}>
            {restaurantQuery.data?.name ?? 'Selected Restaurant'}
          </Text>
        </View>
        <Pressable
          style={styles.clearButton}
          onPress={clearCart}
          accessibilityLabel="Clear cart">
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      </View>

      <FlatList<CartItem>
        data={items}
        keyExtractor={(item) => item.menuItem.id}
        renderItem={({ item }) => (
          <CartItemRow
            item={item}
            onIncrement={() =>
              updateQuantity(item.menuItem.id, item.quantity + 1)
            }
            onDecrement={() =>
              updateQuantity(item.menuItem.id, item.quantity - 1)
            }
            onRemove={() => removeItem(item.menuItem.id)}
          />
        )}
        ItemSeparatorComponent={ItemSeparator}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          <View style={styles.footer}>
            {restaurantQuery.isError ? (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>
                  Could not load restaurant delivery fee.
                </Text>
                <Pressable
                  style={styles.retryLink}
                  onPress={() => void restaurantQuery.refetch()}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            ) : null}

            <BillSummary
              itemTotal={itemTotal}
              deliveryFee={deliveryFee}
              gstAmount={gstAmount}
              grandTotal={grandTotal}
              isFreeDelivery={isFreeDelivery}
              amountForFreeDelivery={amountForFreeDelivery}
            />
          </View>
        }
      />

      <View style={styles.bottomBar}>
        <View style={styles.bottomTotal}>
          <Text style={styles.bottomTotalLabel}>To pay</Text>
          <Text style={styles.bottomTotalValue}>Rs.{grandTotal}</Text>
        </View>
        <PrimaryButton
          title="Proceed to Checkout"
          onPress={handleCheckout}
          loading={isCheckingAuth || restaurantQuery.isLoading}
          style={styles.checkoutButton}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  emptyContainer: {
    justifyContent: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 12,
    gap: 12,
  },
  restaurantInfo: {
    flex: 1,
    gap: 4,
  },
  restaurantLabel: {
    fontSize: 12,
    color: '#667085',
  },
  restaurantName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
  clearButton: {
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B42318',
  },
  listContent: {
    paddingBottom: 24,
  },
  itemSeparator: {
    height: 12,
  },
  footer: {
    marginTop: 16,
    gap: 12,
  },
  errorCard: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#B42318',
  },
  retryLink: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F97316',
  },
  bottomBar: {
    borderTopWidth: 1,
    borderTopColor: '#EAECF0',
    paddingTop: 12,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  bottomTotal: {
    gap: 4,
  },
  bottomTotalLabel: {
    fontSize: 12,
    color: '#667085',
  },
  bottomTotalValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  checkoutButton: {
    flex: 1,
  },
});
