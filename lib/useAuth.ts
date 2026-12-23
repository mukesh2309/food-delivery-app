import type { Session, User } from '@supabase/supabase-js';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { queryClient } from '@/lib/queryClient';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useDemoStore } from '@/store/demoStore';

export type ProtectedRoute = '/checkout' | '/orders' | '/profile' | '/admin';

interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isDemoMode: boolean;
  signOut: () => Promise<void>;
}

const DEMO_USER = {
  id: 'demo-user',
  email: 'demo@foodapp.local',
  app_metadata: {},
  user_metadata: { name: 'Aarav Sharma' },
  aud: 'authenticated',
  created_at: '2026-01-01T00:00:00Z',
} as User;

const DEMO_SESSION = {
  access_token: 'demo-access-token',
  refresh_token: 'demo-refresh-token',
  expires_in: 3600,
  token_type: 'bearer',
  user: DEMO_USER,
} as Session;

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  const demoSignedIn = useDemoStore((state) => state.isSignedIn);
  const setDemoSignedIn = useDemoStore((state) => state.setSignedIn);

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
    if (!isSupabaseConfigured) {
      setDemoSignedIn(false);
      return;
    }
    await supabase.auth.signOut();
    queryClient.removeQueries({ queryKey: ['profile'] });
    queryClient.removeQueries({ queryKey: ['orders'] });
    queryClient.removeQueries({ queryKey: ['admin_orders'] });
  }, [setDemoSignedIn]);

  if (!isSupabaseConfigured) {
    return {
      session: demoSignedIn ? DEMO_SESSION : null,
      user: demoSignedIn ? DEMO_USER : null,
      isLoading: false,
      isDemoMode: true,
      signOut,
    };
  }

  return {
    session,
    user: session?.user ?? null,
    isLoading,
    isDemoMode: false,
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
