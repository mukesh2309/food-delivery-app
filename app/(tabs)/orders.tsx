import { StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';

export default function OrdersScreen() {
  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>Orders</Text>
      <Text style={styles.subtitle}>Your orders will appear here.</Text>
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
