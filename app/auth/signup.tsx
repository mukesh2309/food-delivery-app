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

function mapSignupError(message: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes('already registered') ||
    lower.includes('already exists') ||
    lower.includes('user already')
  ) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (lower.includes('password')) {
    return 'Password is too weak. Use at least 6 characters.';
  }
  if (lower.includes('invalid email')) {
    return 'Please enter a valid email address.';
  }
  return 'Could not create your account right now. Please try again.';
}

export default function SignupScreen() {
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    let valid = true;

    if (name.trim().length < 2) {
      setNameError('Enter your full name.');
      valid = false;
    } else {
      setNameError('');
    }

    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setPhoneError('Enter a valid 10-digit phone number.');
      valid = false;
    } else {
      setPhoneError('');
    }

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

  const handleSignup = async () => {
    setFormError('');
    setSuccessMessage('');
    if (!validate()) return;

    if (!isSupabaseConfigured) {
      setFormError('App is not connected to Supabase yet. Check your .env file.');
      return;
    }

    setIsSubmitting(true);
    try {
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();
      const trimmedEmail = email.trim();

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            name: trimmedName,
            phone: trimmedPhone,
          },
        },
      });

      if (error) {
        setFormError(mapSignupError(error.message));
        return;
      }

      if (data.user?.identities && data.user.identities.length === 0) {
        setFormError(
          'An account with this email already exists. Please sign in instead.'
        );
        return;
      }

      if (data.user && data.session) {
        const { error: profileError } = await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            name: trimmedName,
            phone: trimmedPhone,
            address: null,
            role: 'customer',
          },
          { onConflict: 'id', ignoreDuplicates: true }
        );

        if (profileError) {
          setFormError('Account created, but we could not save your profile.');
          return;
        }
      }

      if (data.session) {
        router.replace(getSafeRedirect(redirect));
        return;
      }

      setSuccessMessage(
        'Account created! Please verify your email, then sign in.'
      );
    } catch {
      setFormError('Network error while creating account. Please try again.');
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
              <Ionicons name="restaurant" size={26} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>
              Join now to explore kitchens, save addresses, and track orders.
            </Text>
          </Animated.View>

          {formError ? (
            <View style={[styles.errorBanner, Shadows.subtle]}>
              <Text style={styles.errorBannerText}>{formError}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={[styles.successBanner, Shadows.subtle]}>
              <Text style={styles.successBannerText}>{successMessage}</Text>
            </View>
          ) : null}

          <Animated.View
            entering={FadeInDown.delay(80).duration(340).springify()}
            style={[styles.formCard, Shadows.card]}>
            <AppInput
              label="Full Name"
              placeholder="Mukesh Shelke"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              error={nameError}
            />

            <AppInput
              label="Phone Number"
              placeholder="9876543210"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              error={phoneError}
            />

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
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              isPassword
              autoCapitalize="none"
              autoComplete="new-password"
              error={passwordError}
            />

            <PrimaryButton
              title="Create Account"
              onPress={handleSignup}
              loading={isSubmitting}
              style={styles.submitButton}
            />
          </Animated.View>

          <Pressable
            style={styles.linkButton}
            onPress={() =>
              router.replace({
                pathname: '/auth/login',
                params: redirect ? { redirect } : undefined,
              })
            }>
            <Text style={styles.linkText}>
              Already have an account?{' '}
              <Text style={styles.linkAccent}>Sign In</Text>
            </Text>
          </Pressable>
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
  successBanner: {
    backgroundColor: Colors.successSoft,
    borderRadius: 14,
    padding: 12,
  },
  successBannerText: {
    fontSize: 13,
    color: Colors.success,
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
