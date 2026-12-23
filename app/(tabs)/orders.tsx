import { StyleSheet, Text } from 'react-native';

import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useRequireAuth } from '@/lib/useAuth';

export default function OrdersScreen() {
  const { session, isLoading } = useRequireAuth('/orders');

  if (isLoading || !session) {
    return (
      <ScreenContainer style={styles.container}>
        <Text style={styles.title}>Orders</Text>
        <LoadingSkeleton count={2} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>Orders</Text>
      <Text style={styles.subtitle}>Your orders will appear here.</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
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
