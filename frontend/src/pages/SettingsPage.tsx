import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Bell, Shield, LogOut, Loader2, Save } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../utils/format';

export const SettingsPage: React.FC = () => {
  const { user, logout, updateUserLocal } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [prefs, setPrefs] = useState({
    likes: user?.notificationPrefs?.likes ?? true,
    comments: user?.notificationPrefs?.comments ?? true,
    follows: user?.notificationPrefs?.follows ?? true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    try {
      const { data } = await api.put('/users/profile', {
        notificationPrefs: prefs,
        themePreference: theme,
      });
      updateUserLocal(data.user);
      showToast('Preferences saved.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not save preferences.'), 'error');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not update password.'), 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <MainLayout hideRightSidebar>
      <div className="max-w-2xl mx-auto space-y-5">
        <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
          Settings
        </h1>

        {/* Appearance */}
        <section className="ch-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            {theme === 'dark' ? (
              <Moon className="w-5 h-5 text-brand-500" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Appearance
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setTheme('light')}
              className={`rounded-xl border p-4 text-left transition ${
                theme === 'light'
                  ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-950/30'
                  : 'border-slate-200 dark:border-surface-darkBorder hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Sun className="w-5 h-5 text-amber-500 mb-2" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">Light Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Clean bright workspace</p>
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`rounded-xl border p-4 text-left transition ${
                theme === 'dark'
                  ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-950/30'
                  : 'border-slate-200 dark:border-surface-darkBorder hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Moon className="w-5 h-5 text-brand-400 mb-2" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Low-light slate palette</p>
            </button>
          </div>
        </section>

        {/* Notifications */}
        <section className="ch-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-brand-500" />
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Notification Preferences
            </h2>
          </div>

          <div className="space-y-3">
            {[
              { key: 'likes' as const, label: 'Post likes', desc: 'Get notified when someone likes your post' },
              { key: 'comments' as const, label: 'Comments', desc: 'Get notified when someone replies to your post' },
              { key: 'follows' as const, label: 'New followers', desc: 'Get notified when someone starts following you' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 cursor-pointer py-1"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{item.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key]}
                  onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                  className="w-4 h-4 accent-brand-600 rounded"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={handleSavePrefs} disabled={savingPrefs} className="ch-btn-primary">
              {savingPrefs ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Preferences
            </button>
          </div>
        </section>

        {/* Password */}
        <form onSubmit={handlePasswordChange} className="ch-card p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-emerald-500" />
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Change Password
            </h2>
          </div>

          <div className="space-y-3">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="ch-input"
              required
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="ch-input"
              required
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="ch-input"
              required
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingPw} className="ch-btn-secondary">
              {savingPw && <Loader2 className="w-4 h-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>

        {/* Session */}
        <section className="ch-card p-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Sign out
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Signed in as @{user?.username}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-4 py-2 text-sm font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </section>
      </div>
    </MainLayout>
  );
};
