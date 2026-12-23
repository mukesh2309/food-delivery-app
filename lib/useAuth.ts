import type { Session, User } from '@supabase/supabase-js';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { queryClient } from '@/lib/queryClient';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export type ProtectedRoute = '/checkout' | '/orders' | '/profile' | '/admin';

export function isAdminUser(email?: string | null): boolean {
  const adminEmail = (process.env.EXPO_PUBLIC_ADMIN_EMAIL ?? '')
    .trim()
    .toLowerCase();
  if (!adminEmail || !email) return false;
  return email.trim().toLowerCase() === adminEmail;
}

interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setSession(data.session ?? null);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setSession(null);
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession ?? null);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    queryClient.removeQueries({ queryKey: ['profile'] });
    queryClient.removeQueries({ queryKey: ['orders'] });
    queryClient.removeQueries({ queryKey: ['admin_orders'] });
  }, []);

  return {
    session,
    user: session?.user ?? null,
    isLoading,
    signOut,
  };
}

export function useRequireAuth(
  redirectTo: ProtectedRoute,
  options?: { skipRedirect?: boolean }
) {
  const router = useRouter();
  const auth = useAuth();
  const skipRedirect = options?.skipRedirect ?? false;

  useFocusEffect(
    useCallback(() => {
      if (!skipRedirect && !auth.isLoading && !auth.session) {
        router.replace({
          pathname: '/auth/login',
          params: { redirect: redirectTo },
        });
      }
    }, [skipRedirect, auth.isLoading, auth.session, redirectTo, router])
  );

  return auth;
}
