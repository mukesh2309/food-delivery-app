import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>Sign In</Text>
      <Text style={styles.subtitle}>
        Authentication will be connected here.
      </Text>

      <Pressable
        style={styles.linkButton}
        onPress={() => router.push('/auth/signup')}>
        <Text style={styles.linkText}>Need an account? Sign Up</Text>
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
