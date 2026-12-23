import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppInput } from '@/components/AppInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Colors, Gradients, Shadows } from '@/lib/theme';

type RedirectTarget = '/' | '/checkout' | '/orders' | '/profile' | '/admin';

function getSafeRedirect(redirect?: string): RedirectTarget {
  if (
    redirect === '/checkout' ||
    redirect === '/orders' ||
    redirect === '/profile' ||
    redirect === '/admin'
  ) {
    return redirect;
  }
  return '/';
}

function mapLoginError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in.';
  }
  if (lower.includes('too many requests')) {
    return 'Too many login attempts. Please wait a moment and try again.';
  }
  return 'Could not sign in right now. Please try again.';
}

export default function LoginScreen() {
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    let valid = true;
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Enter a valid email address.');
      valid = false;
    } else {
      setEmailError('');
    }

    if (!password || password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      valid = false;
    } else {
      setPasswordError('');
    }

    return valid;
  };

  const handleLogin = async () => {
    setFormError('');
    if (!validate()) return;

    if (!isSupabaseConfigured) {
      setFormError('App is not connected to Supabase yet. Check your .env file.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setFormError(mapLoginError(error.message));
        return;
      }

      if (data.user) {
        await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            name:
              typeof data.user.user_metadata?.name === 'string'
                ? data.user.user_metadata.name
                : (data.user.email?.split('@')[0] ?? 'Customer'),
            phone:
              typeof data.user.user_metadata?.phone === 'string'
                ? data.user.user_metadata.phone
                : null,
            role: 'customer',
          },
          { onConflict: 'id', ignoreDuplicates: true }
        );
      }

      router.replace(getSafeRedirect(redirect));
    } catch {
      setFormError('Network error while signing in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer
      style={styles.screen}
      edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Animated.View
            entering={FadeInDown.duration(320).springify()}
            style={styles.heroHeader}>
            <LinearGradient
              colors={[...Gradients.brand]}
              style={[styles.brandBadge, Shadows.brand]}>
              <Ionicons name="flame" size={28} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to order fresh meals and track deliveries live.
            </Text>
          </Animated.View>

          {formError ? (
            <View style={[styles.errorBanner, Shadows.subtle]}>
              <Text style={styles.errorBannerText}>{formError}</Text>
            </View>
          ) : null}

          <Animated.View
            entering={FadeInDown.delay(80).duration(340).springify()}
            style={[styles.formCard, Shadows.card]}>
            <AppInput
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              error={emailError}
            />

            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              isPassword
              autoCapitalize="none"
              autoComplete="password"
              error={passwordError}
            />

            <PrimaryButton
              title="Sign In"
              onPress={handleLogin}
              loading={isSubmitting}
              style={styles.submitButton}
            />
          </Animated.View>

          <View style={styles.footer}>
            <Pressable
              style={styles.linkButton}
              onPress={() =>
                router.push({
                  pathname: '/auth/signup',
                  params: redirect ? { redirect } : undefined,
                })
              }>
              <Text style={styles.linkText}>
                New here?{' '}
                <Text style={styles.linkAccent}>Create an account</Text>
              </Text>
            </Pressable>

            <PrimaryButton
              title="Back to Home"
              variant="secondary"
              onPress={() => router.replace('/')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollContent: {
    gap: 20,
    paddingBottom: 24,
  },
  heroHeader: {
    gap: 8,
    alignItems: 'flex-start',
  },
  brandBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.muted,
  },
  errorBanner: {
    backgroundColor: Colors.errorSoft,
    borderRadius: 14,
    padding: 12,
  },
  errorBannerText: {
    fontSize: 13,
    color: Colors.error,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: Colors.card,
    borderRadius: 22,
    padding: 16,
    gap: 16,
  },
  submitButton: {
    marginTop: 4,
  },
  footer: {
    gap: 12,
  },
  linkButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    fontSize: 14,
    color: Colors.muted,
  },
  linkAccent: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
