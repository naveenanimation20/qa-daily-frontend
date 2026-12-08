import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import AuthLayout from './ui/AuthLayout';
import Spinner from './ui/Spinner';
import { API_BASE_URL } from '../services/api';

export default function VerifyEmail({ onVerified }) {
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');
  const [userData, setUserData] = useState(null);
  const startedRef = useRef(false);
  const onVerifiedRef = useRef(onVerified);
  onVerifiedRef.current = onVerified;

  useEffect(() => {
    // Verification tokens are single-use: never send the request twice
    // (StrictMode / parent re-renders used to re-run this and then show "failed").
    if (startedRef.current) return undefined;
    startedRef.current = true;

    let timer;
    (async () => {
      const token = new URLSearchParams(window.location.search).get('token');
      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link. Please check your email.');
        return;
      }
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/verify-email?token=${encodeURIComponent(token)}`);
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Verification failed');

        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
        setUserData(data.user || null);

        if (data.token && data.user) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          timer = setTimeout(() => {
            if (onVerifiedRef.current) onVerifiedRef.current(data.user);
            else window.location.assign('/');
          }, 2000);
        }
      } catch (err) {
        setStatus('error');
        setMessage(err.message);
      }
    })();
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthLayout
      footer={
        <p className="text-sm text-muted">
          Need help?{' '}
          <a href="mailto:support@qadaily.dev" className="text-brand-soft hover:underline">
            Contact support
          </a>
        </p>
      }
    >
      {status === 'verifying' && (
        <div className="text-center py-4">
          <Spinner size={48} className="border-[3px] mb-6" />
          <h2 className="text-xl font-semibold text-fg mb-2">Verifying your email…</h2>
          <p className="text-sm text-muted">This only takes a moment.</p>
        </div>
      )}

      {status === 'success' && (
        <div className="text-center py-2">
          <div className="h-16 w-16 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={36} className="text-emerald-400" />
          </div>
          <h2 className="text-xl font-semibold text-fg mb-2">Email verified 🎉</h2>
          <p className="text-sm text-muted mb-5">{message}</p>
          {userData && (
            <div className="rounded-xl border border-line bg-canvas p-4 mb-5">
              <p className="font-medium text-fg">Welcome, {userData.name}!</p>
              <p className="text-sm text-muted">{userData.email}</p>
            </div>
          )}
          <p className="text-sm text-brand-soft animate-pulse">Taking you to your feed…</p>
        </div>
      )}

      {status === 'error' && (
        <div className="text-center py-2">
          <div className="h-16 w-16 rounded-full bg-red-500/15 flex items-center justify-center mx-auto mb-5">
            <XCircle size={36} className="text-red-400" />
          </div>
          <h2 className="text-xl font-semibold text-fg mb-3">Verification failed</h2>
          <div className="alert-error mb-5 justify-center">{message}</div>
          <ul className="text-sm text-muted text-left space-y-1 mb-6">
            <li>• The link may have expired (24 hours)</li>
            <li>• The link may have already been used</li>
            <li>• The link may be incomplete</li>
          </ul>
          <a href="/" className="btn-primary w-full">
            Go to sign in
          </a>
        </div>
      )}
    </AuthLayout>
  );
}
