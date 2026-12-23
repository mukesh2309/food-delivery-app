import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BillSummary } from '@/components/BillSummary';
import { CartItemRow } from '@/components/CartItemRow';
import { EmptyState } from '@/components/EmptyState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { fetchRestaurantById, queryKeys } from '@/lib/queries';
import { Colors, Shadows } from '@/lib/theme';
import { useAuth } from '@/lib/useAuth';
import { type CartItem, useCartStore } from '@/store/cartStore';

const FREE_DELIVERY_THRESHOLD = 299;

function ItemSeparator() {
  return <View style={styles.itemSeparator} />;
}

export default function CartScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, isLoading: isAuthLoading } = useAuth();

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

  const handleCheckout = () => {
    if (isAuthLoading) return;
    if (session) {
      router.push('/checkout');
      return;
    }
    router.push({
      pathname: '/auth/login',
      params: { redirect: '/checkout' },
    });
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
    <ScreenContainer style={styles.container} edges={['left', 'right']}>
      <View style={[styles.topHeader, Shadows.subtle]}>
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
              <View style={[styles.errorCard, Shadows.subtle]}>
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

      <View
        style={[
          styles.bottomBar,
          Shadows.card,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}>
        <View style={styles.bottomTotal}>
          <Text style={styles.bottomTotalLabel}>To pay</Text>
          <Text style={styles.bottomTotalValue}>Rs.{grandTotal}</Text>
        </View>
        <PrimaryButton
          title="Proceed to Checkout"
          onPress={handleCheckout}
          loading={isAuthLoading || restaurantQuery.isLoading}
          style={styles.checkoutButton}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  emptyContainer: {
    justifyContent: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 14,
    gap: 12,
  },
  restaurantInfo: {
    flex: 1,
    gap: 2,
  },
  restaurantLabel: {
    fontSize: 12,
    color: Colors.muted,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  clearButton: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: Colors.errorSoft,
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.error,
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
    backgroundColor: Colors.errorSoft,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: Colors.error,
  },
  retryLink: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  bottomBar: {
    marginHorizontal: -16,
    paddingHorizontal: 20,
    paddingTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  bottomTotal: {
    minWidth: 80,
    gap: 2,
  },
  bottomTotalLabel: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '500',
  },
  bottomTotalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
  },
  checkoutButton: {
    flex: 1,
  },
});
