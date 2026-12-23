import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { fetchProfile, queryKeys } from '@/lib/queries';
import { useRequireAuth } from '@/lib/useAuth';

export default function ProfileScreen() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { session, user, isLoading: isAuthLoading, signOut } = useRequireAuth(
    '/profile',
    { skipRedirect: isLoggingOut }
  );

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

  if (isAuthLoading || !session) {
    return (
      <ScreenContainer style={styles.container}>
        <Text style={styles.title}>Profile</Text>
        <LoadingSkeleton count={2} />
      </ScreenContainer>
    );
  }

  const displayName =
    profileQuery.data?.name ??
    (typeof user?.user_metadata?.name === 'string'
      ? user.user_metadata.name
      : 'Customer');
  const displayEmail = user?.email ?? 'Not available';
  const displayAddress =
    profileQuery.data?.address?.trim() || 'No saved address yet';

  return (
    <ScreenContainer style={styles.container}>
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
                {profileQuery.data?.phone || 'Not added'}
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

      <PrimaryButton
        title="Logout"
        variant="secondary"
        onPress={handleLogout}
        loading={isLoggingOut}
      />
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
});
