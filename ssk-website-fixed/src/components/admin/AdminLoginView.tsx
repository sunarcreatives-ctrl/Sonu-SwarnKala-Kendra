import React, { useState } from 'react';
import { AlertCircle, KeyRound, Lock, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStoreData } from '../../contexts/StoreDataContext';
import { useToast } from '../../contexts/ToastContext';
import { BrandLogo } from '../BrandLogo';

export function AdminLoginView() {
  const {
    user,
    isAdmin,
    authError,
    isPasswordRecovery,
    signIn,
    signOut,
    sendPasswordReset,
    updatePassword,
  } = useAuth();
  const { settings } = useStoreData();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const storeName = settings?.store_name || 'Sonu Swarn Kala Kendra';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      showToast('Signed in successfully', 'success', 'Welcome to the Admin Dashboard.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setResetSent(true);
      showToast('Reset link sent', 'info', 'Check your administrator email inbox.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (newPassword.length < 8) {
      setLocalError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await updatePassword(newPassword);
      showToast('Password updated', 'success', 'You may now use your new password.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setSubmitting(false);
    }
  };

  // Password recovery state (user clicked email link)
  if (isPasswordRecovery && user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-4">
        <div className="glass-luxury-card w-full max-w-md rounded-[2rem] p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <BrandLogo logoUrl={settings?.logo_url} storeName={storeName} size="lg" />
            <h1 className="mt-3 font-display text-2xl font-bold text-burgundy">
              Set New Admin Password
            </h1>
            <p className="mt-1 text-xs text-espresso/75">
              Updating credentials for {user.email}
            </p>
          </div>

          {(localError || authError) && (
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{localError || authError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordRecovery} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-espresso">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-espresso">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="luxury-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-golden-glass w-full py-3 text-sm"
            >
              <KeyRound className="h-4 w-4" />
              <span>{submitting ? 'Updating...' : 'Save New Password'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated user who is NOT an active admin in admin_users
  if (user && !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream p-4">
        <div className="glass-luxury-card w-full max-w-md rounded-[2rem] p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-burgundy">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-espresso/80">
            Signed in as <span className="font-semibold">{user.email}</span>, but this account
            does not have active administrator permissions.
          </p>
          {authError && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => void signOut()}
            className="btn-burgundy-glass mt-6 w-full py-3 text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-4">
      <div className="glass-luxury-card w-full max-w-md rounded-[2rem] p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo logoUrl={settings?.logo_url} storeName={storeName} size="lg" />
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark">
            Restricted Store Portal
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-burgundy">
            {mode === 'login' ? 'Administrator Sign In' : 'Reset Admin Password'}
          </h1>
          <p className="mt-1 text-xs text-espresso/70">{storeName}</p>
        </div>

        {(localError || authError) && (
          <div className="mb-4 flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-3 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{localError || authError}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold text-espresso">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy/60" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourdomain.com"
                  className="luxury-input pl-10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1 block text-xs font-semibold text-espresso"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy/60" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="luxury-input pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-golden-glass w-full py-3 text-sm"
            >
              <span>{submitting ? 'Signing In...' : 'Sign In to Dashboard'}</span>
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setLocalError(null);
                  setResetSent(false);
                }}
                className="text-xs font-semibold text-burgundy hover:underline"
              >
                Forgot password?
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            {resetSent ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                If an authorized administrator account exists for <strong>{email}</strong>, a
                password recovery link has been sent.
              </div>
            ) : (
              <div>
                <label
                  htmlFor="reset-email"
                  className="mb-1 block text-xs font-semibold text-espresso"
                >
                  Administrator Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourdomain.com"
                  className="luxury-input"
                />
              </div>
            )}

            {!resetSent && (
              <button
                type="submit"
                disabled={submitting}
                className="btn-golden-glass w-full py-3 text-sm"
              >
                <span>{submitting ? 'Sending...' : 'Send Password Reset Link'}</span>
              </button>
            )}

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLocalError(null);
                }}
                className="text-xs font-semibold text-burgundy hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
