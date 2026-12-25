import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { AdminUserRecord } from '../types/database';
import { getRequiredSupabaseClient, openedFromRecoveryLink, supabase } from '../lib/supabase';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  adminProfile: AdminUserRecord | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(openedFromRecoveryLink);

  const verifyAdminRecord = useCallback(async (currentUser: User | null) => {
    if (!supabase || !currentUser) {
      setAdminProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from('admin_users')
      .select('id, user_id, email, full_name, role, is_active, created_at, updated_at')
      .eq('user_id', currentUser.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      setAdminProfile(null);
      setAuthError(
        'Could not verify administrator permissions. Please ensure database migrations and RLS policies are applied.',
      );
      return;
    }

    if (!data) {
      setAdminProfile(null);
      setAuthError(
        'This account is authenticated, but it is not registered as an active administrator in admin_users.',
      );
      return;
    }

    setAuthError(null);
    setAdminProfile(data as AdminUserRecord);
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const {
        data: { session: currentSession },
        error,
      } = await supabase.auth.getSession();
      if (error) throw error;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      await verifyAdminRecord(currentSession?.user ?? null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Session restoration failed.';
      setAuthError(message);
      setAdminProfile(null);
    } finally {
      setLoading(false);
    }
  }, [verifyAdminRecord]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    void refreshAdminStatus();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      }

      if (event === 'SIGNED_OUT') {
        setAdminProfile(null);
        setAuthError(null);
        setIsPasswordRecovery(false);
        setLoading(false);
        return;
      }

      if (nextSession?.user) {
        // Defer Supabase query slightly outside auth callback lock
        window.setTimeout(() => {
          void verifyAdminRecord(nextSession.user).finally(() => setLoading(false));
        }, 0);
      } else {
        setAdminProfile(null);
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshAdminStatus, verifyAdminRecord]);

  const signIn = useCallback(async (email: string, password: string) => {
    const client = getRequiredSupabaseClient();
    setAuthError(null);
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
    if (data.user) {
      const { data: adminRow, error: adminErr } = await client
        .from('admin_users')
        .select('id, user_id, email, full_name, role, is_active, created_at, updated_at')
        .eq('user_id', data.user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (adminErr) {
        await client.auth.signOut();
        throw new Error(`Admin verification failed: ${adminErr.message}`);
      }

      if (!adminRow) {
        await client.auth.signOut();
        throw new Error(
          'Access denied: your account is not authorized as an active administrator.',
        );
      }

      setAdminProfile(adminRow as AdminUserRecord);
    }
  }, []);

  const signOut = useCallback(async () => {
    const client = getRequiredSupabaseClient();
    setAuthError(null);
    const { error } = await client.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
    setSession(null);
    setUser(null);
    setAdminProfile(null);
    setIsPasswordRecovery(false);
  }, []);

  const sendPasswordReset = useCallback(
    async (email: string) => {
      const client = getRequiredSupabaseClient();
      // Always return to the same website the request was made from
      const baseUrl = window.location.origin;
      const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${baseUrl}/admin`,
      });
      if (error) {
        throw new Error(error.message);
      }
    },
    [],
  );

  const updatePassword = useCallback(async (newPassword: string) => {
    const client = getRequiredSupabaseClient();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) {
      throw new Error(error.message);
    }
    setIsPasswordRecovery(false);
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        adminProfile,
        isAdmin: Boolean(user && adminProfile && adminProfile.is_active),
        loading,
        authError,
        isPasswordRecovery,
        clearPasswordRecovery,
        signIn,
        signOut,
        sendPasswordReset,
        updatePassword,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
