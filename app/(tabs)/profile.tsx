import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { fetchProfile, queryKeys } from '@/lib/queries';
import { queryClient } from '@/lib/queryClient';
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

  return (
    <ScreenContainer style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Profile</Text>
          <View
            style={[
              styles.rolePill,
              currentRole === 'admin' && styles.rolePillAdmin,
            ]}>
            <Text
              style={[
                styles.rolePillText,
                currentRole === 'admin' && styles.rolePillAdminText,
              ]}>
              {currentRole === 'admin' ? 'Admin' : 'Customer'}
            </Text>
          </View>
        </View>

        {isDemoMode ? (
          <View style={styles.demoCard}>
            <Text style={styles.demoTitle}>Demo Mode (No .env yet)</Text>
            <Text style={styles.demoSubtitle}>
              Switch roles to preview Customer vs. Admin views before connecting
              Supabase.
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
          <View style={styles.card}>
            <View style={styles.avatarRow}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={24} color="#F97316" />
              </View>
              <View style={styles.identityWrap}>
                <Text style={styles.name}>{displayName}</Text>
                <Text style={styles.email}>{displayEmail}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color="#667085" />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Phone</Text>
                <Text style={styles.infoValue}>
                  {profile?.phone || 'Not added'}
                </Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color="#667085" />
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>Saved Address</Text>
                <Text style={styles.infoValue}>{displayAddress}</Text>
              </View>
            </View>
          </View>
        )}

        {showAdminEntry ? (
          <Pressable
            style={styles.adminRow}
            onPress={() => router.push('/admin')}>
            <View style={styles.adminLeft}>
              <View style={styles.adminIcon}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color="#F97316"
                />
              </View>
              <View style={styles.adminTextWrap}>
                <Text style={styles.adminTitle}>Admin Panel</Text>
                <Text style={styles.adminSubtitle}>
                  Manage orders and add food items
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#667085" />
          </Pressable>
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
    paddingBottom: 96,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#101828',
  },
  rolePill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
  },
  rolePillAdmin: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#667085',
  },
  rolePillAdminText: {
    color: '#C2410C',
  },
  demoCard: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#C2410C',
  },
  demoSubtitle: {
    fontSize: 12,
    color: '#667085',
  },
  roleSwitchRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  roleOption: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EAECF0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleOptionActive: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  roleOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#101828',
  },
  roleOptionTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityWrap: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    color: '#101828',
  },
  email: {
    fontSize: 14,
    color: '#667085',
  },
  divider: {
    height: 1,
    backgroundColor: '#EAECF0',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoTextWrap: {
    flex: 1,
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#667085',
  },
  infoValue: {
    fontSize: 14,
    color: '#101828',
  },
  adminRow: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 12,
    minHeight: 52,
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
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminTextWrap: {
    flex: 1,
    gap: 4,
  },
  adminTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#101828',
  },
  adminSubtitle: {
    fontSize: 12,
    color: '#667085',
  },
});
