import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { fetchProfile, queryKeys } from '@/lib/queries';
import { queryClient } from '@/lib/queryClient';
import { Colors, Gradients, Shadows } from '@/lib/theme';
import { useRequireAuth } from '@/lib/useAuth';
import { useDemoStore } from '@/store/demoStore';
import type { UserRole } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    session,
    user,
    isLoading: isAuthLoading,
    isDemoMode,
    signOut,
  } = useRequireAuth('/profile', { skipRedirect: isLoggingOut });

  const demoRole = useDemoStore((state) => state.profile.role);
  const setDemoRole = useDemoStore((state) => state.setRole);

  const profileQuery = useQuery({
    queryKey: queryKeys.profile(user?.id ?? ''),
    queryFn: () => fetchProfile(user!.id),
    enabled: Boolean(user?.id),
  });

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await signOut();
      router.replace('/auth/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleDemoRoleSwitch = (nextRole: UserRole) => {
    setDemoRole(nextRole);
    void queryClient.invalidateQueries({
      queryKey: queryKeys.profile(user?.id ?? ''),
    });
  };

  if (isAuthLoading || !session) {
    return (
      <ScreenContainer style={styles.container}>
        <Text style={styles.title}>Profile</Text>
        <LoadingSkeleton count={2} />
      </ScreenContainer>
    );
  }

  const profile = profileQuery.data;
  const displayName =
    profile?.name ??
    (typeof user?.user_metadata?.name === 'string'
      ? user.user_metadata.name
      : 'Customer');
  const displayEmail = user?.email ?? 'Not available';
  const displayAddress = profile?.address?.trim() || 'No saved address yet';
  const currentRole: UserRole = isDemoMode
    ? demoRole
    : (profile?.role ?? 'customer');
  const showAdminEntry = currentRole === 'admin';
  const initials = displayName.trim().charAt(0).toUpperCase() || 'U';

  return (
    <ScreenContainer style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Profile</Text>

        {profileQuery.isLoading ? (
          <LoadingSkeleton count={2} />
        ) : profileQuery.isError ? (
          <EmptyState
            iconName="alert-circle-outline"
            message="Could not load your profile details. Please try again."
            actionLabel="Retry"
            onAction={() => void profileQuery.refetch()}
          />
        ) : (
          <>
            <LinearGradient
              colors={[...Gradients.promo]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.heroCard, Shadows.brand]}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.identityWrap}>
                <Text style={styles.name}>{displayName}</Text>
                <Text style={styles.email}>{displayEmail}</Text>
              </View>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>
                  {currentRole === 'admin' ? 'ADMIN' : 'MEMBER'}
                </Text>
              </View>
            </LinearGradient>

            <View style={[styles.card, Shadows.card]}>
              <View style={styles.infoRow}>
                <View style={styles.iconCircle}>
                  <Ionicons
                    name="call-outline"
                    size={18}
                    color={Colors.primary}
                  />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <Text style={styles.infoValue}>
                    {profile?.phone || 'Not added'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <View style={styles.iconCircle}>
                  <Ionicons
                    name="location-outline"
                    size={18}
                    color={Colors.primary}
                  />
                </View>
                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoLabel}>Saved Address</Text>
                  <Text style={styles.infoValue}>{displayAddress}</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {isDemoMode ? (
          <View style={[styles.demoCard, Shadows.card]}>
            <Text style={styles.demoTitle}>Demo Role Switcher</Text>
            <Text style={styles.demoSubtitle}>
              Preview Customer vs. Admin views before connecting Supabase.
            </Text>
            <View style={styles.roleSwitchRow}>
              <Pressable
                style={[
                  styles.roleOption,
                  demoRole === 'customer' && styles.roleOptionActive,
                ]}
                onPress={() => handleDemoRoleSwitch('customer')}>
                <Text
                  style={[
                    styles.roleOptionText,
                    demoRole === 'customer' && styles.roleOptionTextActive,
                  ]}>
                  Customer
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.roleOption,
                  demoRole === 'admin' && styles.roleOptionActive,
                ]}
                onPress={() => handleDemoRoleSwitch('admin')}>
                <Text
                  style={[
                    styles.roleOptionText,
                    demoRole === 'admin' && styles.roleOptionTextActive,
                  ]}>
                  Admin
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {showAdminEntry ? (
          <AnimatedPressable
            style={[styles.adminRow, Shadows.card]}
            onPress={() => router.push('/admin')}
            scaleTo={0.98}>
            <View style={styles.adminLeft}>
              <LinearGradient
                colors={[...Gradients.brand]}
                style={styles.adminIcon}>
                <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
              </LinearGradient>
              <View style={styles.adminTextWrap}>
                <Text style={styles.adminTitle}>Admin Panel</Text>
                <Text style={styles.adminSubtitle}>
                  Manage orders and add food items
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </AnimatedPressable>
        ) : null}

        <PrimaryButton
          title="Logout"
          variant="secondary"
          onPress={handleLogout}
          loading={isLoggingOut}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 104,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  identityWrap: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  email: {
    fontSize: 13,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  roleBadge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surface,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextWrap: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.muted,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  demoCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  demoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  demoSubtitle: {
    fontSize: 12,
    color: Colors.muted,
  },
  roleSwitchRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  roleOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleOptionActive: {
    backgroundColor: Colors.primary,
  },
  roleOptionText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  roleOptionTextActive: {
    color: '#FFFFFF',
  },
  adminRow: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 14,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  adminLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  adminIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminTextWrap: {
    flex: 1,
    gap: 2,
  },
  adminTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  adminSubtitle: {
    fontSize: 12,
    color: Colors.muted,
  },
});
