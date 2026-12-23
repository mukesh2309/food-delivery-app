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

import { AppInput } from '@/components/AppInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useDemoStore } from '@/store/demoStore';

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
      useDemoStore.getState().setSignedIn(true);
      router.replace(getSafeRedirect(redirect));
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

      // Supabase returns an empty identities array when email confirmation is on and email already exists
      if (data.user?.identities && data.user.identities.length === 0) {
        setFormError(
          'An account with this email already exists. Please sign in instead.'
        );
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: data.user.id,
          name: trimmedName,
          phone: trimmedPhone,
          address: null,
          role: 'customer',
        });

        if (profileError && data.session) {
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
          <View style={styles.header}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>
              Sign up to place orders and track deliveries.
            </Text>
          </View>

          {formError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{formError}</Text>
            </View>
          ) : null}

          {successMessage ? (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>{successMessage}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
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
          </View>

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
    paddingTop: 16,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    gap: 24,
    paddingBottom: 24,
  },
  header: {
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
  errorBanner: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#B42318',
    borderRadius: 12,
    padding: 12,
  },
  errorBannerText: {
    fontSize: 13,
    color: '#B42318',
    fontWeight: '600',
  },
  successBanner: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#067647',
    borderRadius: 12,
    padding: 12,
  },
  successBannerText: {
    fontSize: 13,
    color: '#067647',
    fontWeight: '600',
  },
  form: {
    gap: 16,
  },
  submitButton: {
    marginTop: 8,
  },
  linkButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: {
    fontSize: 14,
    color: '#667085',
  },
  linkAccent: {
    color: '#F97316',
    fontWeight: '600',
  },
});
