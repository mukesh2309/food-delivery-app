import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { AppInput } from '@/components/AppInput';
import { BillSummary } from '@/components/BillSummary';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { RazorpayModal } from '@/components/RazorpayModal';
import { ScreenContainer } from '@/components/ScreenContainer';
import {
  createOrderWithItems,
  fetchProfile,
  fetchRestaurantById,
  queryKeys,
} from '@/lib/queries';
import { queryClient } from '@/lib/queryClient';
import { Colors, Shadows } from '@/lib/theme';
import { useRequireAuth } from '@/lib/useAuth';
import { useCartStore } from '@/store/cartStore';

const FREE_DELIVERY_THRESHOLD = 299;
type PaymentMethod = 'razorpay' | 'cod';

export default function CheckoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, user, isLoading: isAuthLoading } = useRequireAuth(
    '/checkout'
  );

  const items = useCartStore((state) => state.items);
  const restaurantId = useCartStore((state) => state.restaurantId);
  const clearCart = useCartStore((state) => state.clearCart);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);

  const [address, setAddress] = useState('');
  const [addressInitialized, setAddressInitialized] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [paymentError, setPaymentError] = useState('');
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(false);

  const profileQuery = useQuery({
    queryKey: queryKeys.profile(user?.id ?? ''),
    queryFn: () => fetchProfile(user!.id),
    enabled: Boolean(user?.id),
  });

  const restaurantQuery = useQuery({
    queryKey: queryKeys.restaurant(restaurantId ?? ''),
    queryFn: () => fetchRestaurantById(restaurantId!),
    enabled: Boolean(restaurantId) && items.length > 0,
  });

  useEffect(() => {
    if (!addressInitialized && profileQuery.data) {
      if (profileQuery.data.address) {
        setAddress(profileQuery.data.address);
      }
      setAddressInitialized(true);
    }
  }, [addressInitialized, profileQuery.data]);

  const itemTotal = Math.round(getTotalPrice());
  const isFreeDelivery = itemTotal > FREE_DELIVERY_THRESHOLD;
  const amountForFreeDelivery = isFreeDelivery
    ? 0
    : FREE_DELIVERY_THRESHOLD + 1 - itemTotal;

  const baseDeliveryFee = restaurantQuery.data?.delivery_fee ?? 0;
  const deliveryFee = isFreeDelivery ? 0 : baseDeliveryFee;
  const gstAmount = Math.round(itemTotal * 0.05);
  const grandTotal = itemTotal + deliveryFee + gstAmount;

  const validateAddress = (): boolean => {
    if (address.trim().length < 10) {
      setAddressError(
        'Enter your complete delivery address (at least 10 characters).'
      );
      return false;
    }
    setAddressError('');
    return true;
  };

  const finalizeOrder = async (paymentId: string | null) => {
    if (!user) return;
    setIsPlacingOrder(true);
    setPaymentError('');

    try {
      const order = await createOrderWithItems({
        userId: user.id,
        total: grandTotal,
        address: address.trim(),
        paymentId,
        items: items.map((item) => ({
          menuItemId: item.menuItem.id,
          quantity: item.quantity,
          price: item.menuItem.price,
        })),
      });

      setOrderCompleted(true);
      clearCart();
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders(user.id) });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.profile(user.id),
      });

      router.replace({
        pathname: '/order/[id]',
        params: { id: order.id },
      });
    } catch {
      setPaymentError(
        'Could not save your order. Your cart items are still saved—please try again.'
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handlePayPress = () => {
    setPaymentError('');
    if (!validateAddress()) return;

    if (paymentMethod === 'cod') {
      void finalizeOrder(null);
      return;
    }

    setIsRazorpayOpen(true);
  };

  const handleRazorpaySuccess = (paymentId: string) => {
    setIsRazorpayOpen(false);
    void finalizeOrder(paymentId);
  };

  const handleRazorpayFailure = (message: string) => {
    setIsRazorpayOpen(false);
    setPaymentError(message);
  };

  if (isAuthLoading || !session) {
    return (
      <ScreenContainer
        style={styles.screen}
        edges={['bottom', 'left', 'right']}>
        <LoadingSkeleton count={2} />
      </ScreenContainer>
    );
  }

  if (items.length === 0 && !orderCompleted) {
    return (
      <ScreenContainer
        style={styles.emptyContainer}
        edges={['bottom', 'left', 'right']}>
        <EmptyState
          iconName="cart-outline"
          message="Your cart is empty. Add items before checking out."
          actionLabel="Back to Home"
          onAction={() => router.replace('/')}
        />
      </ScreenContainer>
    );
  }

  const customerName =
    profileQuery.data?.name ??
    (typeof user?.user_metadata?.name === 'string'
      ? user.user_metadata.name
      : 'Customer');
  const customerEmail = user?.email ?? '';
  const customerPhone = profileQuery.data?.phone ?? '';

  return (
    <ScreenContainer style={styles.screen} edges={['left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {paymentError ? (
            <View style={[styles.errorBanner, Shadows.subtle]}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorBannerText}>{paymentError}</Text>
            </View>
          ) : null}

          <View style={[styles.card, Shadows.card]}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <AppInput
              label="Full Address"
              placeholder="Flat, building, street, landmark"
              value={address}
              onChangeText={(text) => {
                setAddress(text);
                if (addressError) setAddressError('');
              }}
              error={addressError}
            />
          </View>

          <View style={[styles.card, Shadows.card]}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            {restaurantQuery.data ? (
              <Text style={styles.restaurantName}>
                {restaurantQuery.data.name}
              </Text>
            ) : null}

            <View style={styles.itemsList}>
              {items.map((item) => (
                <View key={item.menuItem.id} style={styles.itemRow}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.quantity}x {item.menuItem.name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    Rs.{Math.round(item.menuItem.price * item.quantity)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <BillSummary
            itemTotal={itemTotal}
            deliveryFee={deliveryFee}
            gstAmount={gstAmount}
            grandTotal={grandTotal}
            isFreeDelivery={isFreeDelivery}
            amountForFreeDelivery={amountForFreeDelivery}
          />

          <View style={[styles.card, Shadows.card]}>
            <Text style={styles.sectionTitle}>Payment Method</Text>

            <AnimatedPressable
              style={[
                styles.methodOption,
                paymentMethod === 'razorpay' && styles.methodSelected,
              ]}
              onPress={() => setPaymentMethod('razorpay')}
              scaleTo={0.98}>
              <View style={styles.methodLeft}>
                <View
                  style={[
                    styles.methodIconBox,
                    paymentMethod === 'razorpay' && styles.methodIconSelected,
                  ]}>
                  <Ionicons
                    name="card"
                    size={18}
                    color={
                      paymentMethod === 'razorpay' ? '#FFFFFF' : Colors.muted
                    }
                  />
                </View>
                <View style={styles.methodTextWrap}>
                  <Text style={styles.methodTitle}>
                    Pay Online (Razorpay Test)
                  </Text>
                  <Text style={styles.methodSubtitle}>
                    UPI, Cards, Netbanking (Test Mode)
                  </Text>
                </View>
              </View>
              <Ionicons
                name={
                  paymentMethod === 'razorpay'
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={
                  paymentMethod === 'razorpay' ? Colors.primary : Colors.muted
                }
              />
            </AnimatedPressable>

            <AnimatedPressable
              style={[
                styles.methodOption,
                paymentMethod === 'cod' && styles.methodSelected,
              ]}
              onPress={() => setPaymentMethod('cod')}
              scaleTo={0.98}>
              <View style={styles.methodLeft}>
                <View
                  style={[
                    styles.methodIconBox,
                    paymentMethod === 'cod' && styles.methodIconSelected,
                  ]}>
                  <Ionicons
                    name="cash"
                    size={18}
                    color={paymentMethod === 'cod' ? '#FFFFFF' : Colors.muted}
                  />
                </View>
                <View style={styles.methodTextWrap}>
                  <Text style={styles.methodTitle}>Cash on Delivery</Text>
                  <Text style={styles.methodSubtitle}>
                    Pay cash or UPI when your order arrives
                  </Text>
                </View>
              </View>
              <Ionicons
                name={
                  paymentMethod === 'cod'
                    ? 'radio-button-on'
                    : 'radio-button-off'
                }
                size={20}
                color={paymentMethod === 'cod' ? Colors.primary : Colors.muted}
              />
            </AnimatedPressable>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            Shadows.card,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}>
          <PrimaryButton
            title={
              paymentMethod === 'razorpay'
                ? `Pay Rs.${grandTotal}`
                : `Place Order (COD) • Rs.${grandTotal}`
            }
            onPress={handlePayPress}
            loading={isPlacingOrder || restaurantQuery.isLoading}
          />
        </View>
      </KeyboardAvoidingView>

      <RazorpayModal
        visible={isRazorpayOpen}
        amountInRupees={grandTotal}
        customerName={customerName}
        customerEmail={customerEmail}
        customerPhone={customerPhone}
        onSuccess={handleRazorpaySuccess}
        onFailure={handleRazorpayFailure}
        onClose={() =>
          handleRazorpayFailure(
            'Payment was cancelled. Your cart items are saved.'
          )
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: 12,
  },
  flex: {
    flex: 1,
  },
  emptyContainer: {
    justifyContent: 'center',
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 24,
  },
  errorBanner: {
    backgroundColor: Colors.errorSoft,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.error,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  restaurantName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  itemsList: {
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  methodOption: {
    minHeight: 58,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  methodSelected: {
    backgroundColor: Colors.primarySoft,
  },
  methodLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  methodIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIconSelected: {
    backgroundColor: Colors.primary,
  },
  methodTextWrap: {
    flex: 1,
    gap: 2,
  },
  methodTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  methodSubtitle: {
    fontSize: 12,
    color: Colors.muted,
  },
  bottomBar: {
    marginHorizontal: -16,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
