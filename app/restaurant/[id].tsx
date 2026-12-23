import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>Restaurant Details</Text>
      <Text style={styles.subtitle}>Restaurant ID: {id}</Text>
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
