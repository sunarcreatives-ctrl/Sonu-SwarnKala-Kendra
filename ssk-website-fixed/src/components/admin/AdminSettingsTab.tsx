import React, { useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import type { AdminUserRecord } from '../../types/database';

export function AdminSettingsTab() {
  const { adminProfile, user, updatePassword } = useAuth();
  const { showToast } = useToast();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPw, setUpdatingPw] = useState(false);

  // Optional Edge Function multi-admin management
  const [teamAdmins, setTeamAdmins] = useState<AdminUserRecord[] | null>(null);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviting, setInviting] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('Invalid password', 'error', 'Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Mismatch', 'error', 'Passwords do not match.');
      return;
    }

    setUpdatingPw(true);
    try {
      await updatePassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully', 'success');
    } catch (err) {
      showToast(
        'Password update failed',
        'error',
        err instanceof Error ? err.message : 'Unable to update password.',
      );
    } finally {
      setUpdatingPw(false);
    }
  };

  const handleLoadTeam = async () => {
    setLoadingTeam(true);
    setTeamError(null);
    try {
      const supabase = getRequiredSupabaseClient();
      const { data, error } = await supabase.functions.invoke('manage-admins', {
        body: { action: 'list' },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setTeamAdmins(data?.admins ?? []);
    } catch (err) {
      setTeamError(
        err instanceof Error
          ? `${err.message}. Ensure the manage-admins Edge Function is deployed in Supabase if you want dashboard-based admin invites.`
          : 'Could not reach manage-admins Edge Function.',
      );
    } finally {
      setLoadingTeam(false);
    }
  };

  const handleInviteAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const { data, error } = await supabase.functions.invoke('manage-admins', {
        body: {
          action: 'invite',
          email: inviteEmail,
          full_name: inviteName,
          role: 'admin',
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      showToast('Administrator invited', 'success', `Invitation sent to ${inviteEmail}`);
      setInviteEmail('');
      setInviteName('');
      await handleLoadTeam();
    } catch (err) {
      showToast('Invite failed', 'error', err instanceof Error ? err.message : 'Invite error.');
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-burgundy">
          Settings &amp; Security
        </h2>
        <p className="text-xs text-espresso/75">
          Manage your administrator credentials, active role verification, and team access.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Account Info */}
        <div className="glass-luxury-card rounded-3xl p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-burgundy" />
            <h3 className="font-display text-lg font-bold text-espresso">
              Active Administrator Session
            </h3>
          </div>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="rounded-2xl border border-gold/30 bg-white/80 p-3">
              <dt className="text-[11px] font-semibold uppercase text-espresso/60">Name</dt>
              <dd className="font-semibold text-espresso">
                {adminProfile?.full_name || 'Store Owner'}
              </dd>
            </div>
            <div className="rounded-2xl border border-gold/30 bg-white/80 p-3">
              <dt className="text-[11px] font-semibold uppercase text-espresso/60">Email</dt>
              <dd className="font-semibold text-espresso">{user?.email || adminProfile?.email}</dd>
            </div>
            <div className="rounded-2xl border border-gold/30 bg-white/80 p-3">
              <dt className="text-[11px] font-semibold uppercase text-espresso/60">Role</dt>
              <dd className="inline-block rounded-full bg-burgundy/10 px-2.5 py-0.5 text-xs font-bold uppercase text-burgundy">
                {adminProfile?.role || 'admin'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Password Update */}
        <form onSubmit={handlePasswordChange} className="glass-luxury-card space-y-4 rounded-3xl p-6">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-burgundy" />
            <h3 className="font-display text-lg font-bold text-espresso">Change Password</h3>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">New Password</label>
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
              placeholder="Repeat new password"
              className="luxury-input"
            />
          </div>

          <button
            type="submit"
            disabled={updatingPw}
            className="btn-golden-glass px-6 py-2.5 text-xs sm:text-sm"
          >
            {updatingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Multi-Admin Edge Function Management (for super_admin) */}
      {adminProfile?.role === 'super_admin' && (
        <div className="glass-luxury-card space-y-4 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-burgundy" />
              <div>
                <h3 className="font-display text-lg font-bold text-espresso">
                  Additional Administrators (Edge Function)
                </h3>
                <p className="text-xs text-espresso/70">
                  Powered securely by the <code className="font-mono">manage-admins</code> Supabase
                  Edge Function.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleLoadTeam()}
              disabled={loadingTeam}
              className="btn-burgundy-glass px-4 py-2 text-xs"
            >
              {loadingTeam ? 'Loading...' : 'Load Admin Team'}
            </button>
          </div>

          {teamError && (
            <p className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              {teamError}
            </p>
          )}

          {teamAdmins && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {teamAdmins.map((adm) => (
                  <div
                    key={adm.id}
                    className="flex items-center justify-between rounded-2xl border border-gold/30 bg-white/80 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-espresso">{adm.full_name}</p>
                      <p className="text-espresso/70">{adm.email}</p>
                    </div>
                    <span className="rounded-full bg-burgundy/10 px-2.5 py-0.5 font-semibold uppercase text-burgundy">
                      {adm.role}
                    </span>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleInviteAdmin}
                className="grid grid-cols-1 gap-3 border-t border-gold/25 pt-4 sm:grid-cols-3"
              >
                <input
                  type="text"
                  required
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  placeholder="Full Name"
                  className="luxury-input"
                />
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Admin Email"
                  className="luxury-input"
                />
                <button
                  type="submit"
                  disabled={inviting}
                  className="btn-golden-glass px-4 py-2 text-xs"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{inviting ? 'Inviting...' : 'Invite Admin'}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
