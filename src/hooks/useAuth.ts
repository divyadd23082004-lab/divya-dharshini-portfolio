import { useCallback, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface AdminAuthState {
  loading: boolean;
  user: User | null;
  session: Session | null;
  isAuthorizedAdmin: boolean;
  authError: string | null;
}

async function verifyAdminRecord(user: User | null): Promise<boolean> {
  if (!user || !supabase) return false;

  const { data, error } = await supabase
    .from('admin_users')
    .select('id, user_id, email')
    .or(`user_id.eq.${user.id},email.ilike.${user.email ?? ''}`)
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return false;
  }

  return true;
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({
    loading: isSupabaseConfigured,
    user: null,
    session: null,
    isAuthorizedAdmin: false,
    authError: null,
  });

  const refreshSession = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setState({
        loading: false,
        user: null,
        session: null,
        isAuthorizedAdmin: false,
        authError: null,
      });
      return;
    }

    setState((prev) => ({ ...prev, loading: true, authError: null }));

    const { data, error } = await supabase.auth.getSession();
    if (error) {
      setState({
        loading: false,
        user: null,
        session: null,
        isAuthorizedAdmin: false,
        authError: error.message,
      });
      return;
    }

    const session = data.session;
    if (!session?.user) {
      setState({
        loading: false,
        user: null,
        session: null,
        isAuthorizedAdmin: false,
        authError: null,
      });
      return;
    }

    const isAdmin = await verifyAdminRecord(session.user);
    if (!isAdmin) {
      await supabase.auth.signOut();
      setState({
        loading: false,
        user: null,
        session: null,
        isAuthorizedAdmin: false,
        authError:
          'Access denied. This account is not registered in the authorized admin_users table.',
      });
      return;
    }

    setState({
      loading: false,
      user: session.user,
      session,
      isAuthorizedAdmin: true,
      authError: null,
    });
  }, []);

  useEffect(() => {
    void refreshSession();

    if (!isSupabaseConfigured || !supabase) return;

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!nextSession?.user) {
        setState({
          loading: false,
          user: null,
          session: null,
          isAuthorizedAdmin: false,
          authError: null,
        });
        return;
      }

      void verifyAdminRecord(nextSession.user).then(async (isAdmin) => {
        if (!isAdmin) {
          await supabase?.auth.signOut();
          setState({
            loading: false,
            user: null,
            session: null,
            isAuthorizedAdmin: false,
            authError:
              'Access denied. This account is not authorized to administer the portfolio.',
          });
          return;
        }
        setState({
          loading: false,
          user: nextSession.user,
          session: nextSession,
          isAuthorizedAdmin: true,
          authError: null,
        });
      });
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [refreshSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error('Supabase is not configured yet.');
    }
    setState((prev) => ({ ...prev, loading: true, authError: null }));
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setState((prev) => ({ ...prev, loading: false, authError: error.message }));
      throw new Error(error.message);
    }

    const isAdmin = await verifyAdminRecord(data.user);
    if (!isAdmin) {
      await supabase.auth.signOut();
      const errMsg =
        'Access denied. Your account is not listed in public.admin_users. Contact the site owner.';
      setState({
        loading: false,
        user: null,
        session: null,
        isAuthorizedAdmin: false,
        authError: errMsg,
      });
      throw new Error(errMsg);
    }

    setState({
      loading: false,
      user: data.user,
      session: data.session,
      isAuthorizedAdmin: true,
      authError: null,
    });
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setState({
      loading: false,
      user: null,
      session: null,
      isAuthorizedAdmin: false,
      authError: null,
    });
  }, []);

  return {
    ...state,
    signIn,
    signOut,
    refreshSession,
  };
}
