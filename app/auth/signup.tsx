import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';

export default function SignupScreen() {
  const router = useRouter();

  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>
      <Text style={styles.subtitle}>
        Account registration will be connected here.
      </Text>

      <Pressable
        style={styles.linkButton}
        onPress={() => router.push('/auth/login')}>
        <Text style={styles.linkText}>Already have an account? Sign In</Text>
      </Pressable>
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
  linkButton: {
    minHeight: 44,
    justifyContent: 'center',
  },
  linkText: {
    color: '#F97316',
    fontWeight: '600',
    fontSize: 15,
  },
});
