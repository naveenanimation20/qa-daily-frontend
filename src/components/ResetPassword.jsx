import { useState } from 'react';
import { Check, AlertCircle } from 'lucide-react';
import AuthLayout from './ui/AuthLayout';
import PasswordInput from './ui/PasswordInput';
import { API_BASE_URL } from '../services/api';

export default function ResetPassword() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(token ? '' : 'This reset link is invalid or incomplete.');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters');
    if (newPassword !== confirmPassword) return setError('Passwords do not match');

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setSuccess(true);
        setTimeout(() => window.location.assign('/'), 3000);
      } else {
        setError(data.error || 'Failed to reset password');
      }
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      subtitle="Choose a new password"
      footer={
        <a href="/" className="text-sm font-semibold text-brand-soft hover:underline">
          Back to sign in
        </a>
      }
    >
      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="alert-error" role="alert">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}
          <div>
            <label htmlFor="rp-new" className="label">New password</label>
            <PasswordInput
              id="rp-new"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <p className="text-xs text-subtle mt-1.5">At least 6 characters</p>
          </div>
          <div>
            <label htmlFor="rp-confirm" className="label">Confirm password</label>
            <PasswordInput
              id="rp-confirm"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button type="submit" disabled={loading || !token} className="btn-primary w-full py-3">
            {loading ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
      ) : (
        <div className="text-center py-2">
          <div className="h-16 w-16 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
            <Check size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-semibold text-fg mb-1">Password updated</h2>
          <p className="text-sm text-muted">Redirecting you to sign in…</p>
        </div>
      )}
    </AuthLayout>
  );
}
