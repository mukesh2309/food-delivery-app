import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <ScreenContainer
      style={styles.container}
      edges={['bottom', 'left', 'right']}>
      <Text style={styles.title}>Order Placed!</Text>
      <Text style={styles.subtitle}>
        Live tracking for order #{id} will be built in the next step.
      </Text>
      <PrimaryButton
        title="Back to Home"
        onPress={() => router.replace('/')}
        style={styles.button}
      />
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
  button: {
    marginTop: 8,
  },
});
