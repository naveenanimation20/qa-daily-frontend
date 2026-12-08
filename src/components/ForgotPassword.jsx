import { useState } from 'react';
import { Mail, Check, AlertCircle } from 'lucide-react';
import Modal from './ui/Modal';
import { API_BASE_URL } from '../services/api';

export default function ForgotPassword({ isOpen, onClose }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) setSuccess(true);
      else setError(data.error || 'Failed to send reset email');
    } catch {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setSuccess(false);
    setError('');
    onClose();
  };

  return (
    <Modal open={isOpen} onClose={handleClose} title={success ? undefined : 'Reset your password'} hideHeader={success} maxWidth="max-w-md">
      {!success ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted">Enter your account email and we’ll send you a link to reset your password.</p>
          {error && (
            <div className="alert-error" role="alert">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}
          <div>
            <label htmlFor="fp-email" className="label">Email</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
              <input
                id="fp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoFocus
                className="input pl-11"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={loading || !email.trim()} className="btn-primary flex-1">
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-center py-2">
          <div className="h-14 w-14 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
            <Check size={28} className="text-emerald-400" />
          </div>
          <h3 className="text-lg font-semibold text-fg mb-1">Check your inbox</h3>
          <p className="text-sm text-muted mb-6">
            If an account exists for <span className="text-fg">{email}</span>, a reset link is on its way. It expires in 1 hour.
          </p>
          <button onClick={handleClose} className="btn-primary w-full">
            Got it
          </button>
        </div>
      )}
    </Modal>
  );
}
