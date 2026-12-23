import { StyleSheet, Text } from 'react-native';

import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useRequireAuth } from '@/lib/useAuth';

export default function CheckoutScreen() {
  const { session, isLoading } = useRequireAuth('/checkout');

  if (isLoading || !session) {
    return (
      <ScreenContainer
        style={styles.container}
        edges={['bottom', 'left', 'right']}>
        <LoadingSkeleton count={2} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      style={styles.container}
      edges={['bottom', 'left', 'right']}>
      <Text style={styles.title}>Checkout</Text>
      <Text style={styles.subtitle}>
        Delivery address and payment will be implemented here.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#101828',
  },
  subtitle: {
    fontSize: 14,
    color: '#667085',
  },
});
