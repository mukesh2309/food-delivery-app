import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useCartStore } from '@/store/cartStore';

export default function HomeScreen() {
  const router = useRouter();
  const totalItems = useCartStore((state) => state.getTotalItems());

  return (
    <ScreenContainer style={styles.container}>
      <Text style={styles.title}>Food Delivery App</Text>
      <Text style={styles.subtitle}>
        Project setup ready. Follow the build plan prompts to add features.
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Environment Status</Text>
        <Text style={styles.cardText}>
          Supabase configured: {isSupabaseConfigured ? 'Yes' : 'No (add .env)'}
        </Text>
        <Text style={styles.cardText}>Cart items: {totalItems}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.button}
          onPress={() => router.push('/restaurant/sample-1')}>
          <Text style={styles.buttonText}>Open Sample Restaurant</Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.push('/auth/login')}>
          <Text style={styles.secondaryButtonText}>Go to Sign In</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#EAECF0',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
  cardText: {
    fontSize: 14,
    color: '#667085',
  },
  actions: {
    gap: 12,
  },
  button: {
    backgroundColor: '#F97316',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: '#101828',
    fontWeight: '600',
    fontSize: 15,
  },
});
