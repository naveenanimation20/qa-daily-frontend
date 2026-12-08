import { useEffect, useRef, useState } from 'react';
import { Mail, User, AlertCircle, CheckCircle2, Send } from 'lucide-react';
import ForgotPassword from './ForgotPassword';
import AuthLayout from './ui/AuthLayout';
import PasswordInput from './ui/PasswordInput';
import { API_BASE_URL } from '../services/api';

const BACKEND_ORIGIN = new URL(API_BASE_URL).origin;

function isInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|LinkedInApp|Twitter|; wv\)/i.test(ua);
}

// `embedded` renders just the form (for the sign-in dialog) instead of the
// full-page layout. `initialSignup` opens on the Sign up tab.
export default function Login({ onLogin, onShowTerms, onShowPrivacy, embedded = false, initialSignup = false, heading }) {
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(initialSignup);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const cleanupRef = useRef(null);

  useEffect(() => () => cleanupRef.current?.(), []);

  const switchMode = (signup) => {
    setIsSignup(signup);
    setError('');
    setSuccessMessage('');
    setRequiresVerification(false);
  };

  const handleInputChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleResendVerification = async () => {
    setIsResending(true);
    setError('');
    setSuccessMessage('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Failed to resend verification email');
      setSuccessMessage('Verification email sent! Please check your inbox.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsResending(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    const email = formData.email.trim();
    if (!email || !formData.password) return setError('Please fill in all fields');
    if (isSignup && !formData.name.trim()) return setError('Please enter your name');
    if (formData.password.length < 6) return setError('Password must be at least 6 characters');

    setIsLoading(true);
    setError('');
    setSuccessMessage('');
    setRequiresVerification(false);

    try {
      const endpoint = isSignup ? '/api/auth/register' : '/api/auth/login';
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, email, name: formData.name.trim() }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.requiresVerification) {
          setRequiresVerification(true);
          setUnverifiedEmail(data.email || email);
          setError('Please verify your email address before logging in.');
          return;
        }
        throw new Error(data.error || 'Authentication failed');
      }

      if (isSignup && data.requiresVerification) {
        setSuccessMessage('Account created! Check your email to verify your account.');
        setRequiresVerification(true);
        setUnverifiedEmail(data.email || email);
        setFormData({ name: '', email: '', password: '' });
        return;
      }

      if (data.token && data.user) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLogin(data.user);
      } else {
        throw new Error('Unexpected response from server');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    setError('');
    setSuccessMessage('');
    const width = 520;
    const height = 680;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const popup = window.open(
      `${API_BASE_URL}/api/auth/${provider}`,
      'qa-daily-oauth',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    if (!popup) {
      setError('Pop-up was blocked. Please allow pop-ups for this site and try again.');
      return;
    }
    setIsLoading(true);

    let done = false;
    const cleanup = () => {
      window.removeEventListener('message', handleMessage);
      clearInterval(timer);
      cleanupRef.current = null;
    };

    function handleMessage(event) {
      // Only trust messages from our backend or our own origin.
      if (event.origin !== BACKEND_ORIGIN && event.origin !== window.location.origin) return;
      const { type, token, user } = event.data || {};
      if (type === 'oauth_success' && token && user) {
        done = true;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        cleanup();
        try {
          popup.close();
        } catch {
          /* ignore */
        }
        setIsLoading(false);
        onLogin(user);
      }
    }

    const timer = setInterval(() => {
      if (popup.closed) {
        cleanup();
        setIsLoading(false);
        if (!done && !localStorage.getItem('token')) setError('Login was cancelled');
      }
    }, 500);

    window.addEventListener('message', handleMessage);
    cleanupRef.current = cleanup;
  };

  const footer = (
    <button onClick={() => switchMode(!isSignup)} className="text-sm text-muted hover:text-fg transition-colors">
      {isSignup ? 'Already have an account? ' : 'New to QA Daily? '}
      <span className="font-semibold text-brand-soft">{isSignup ? 'Sign in' : 'Create an account'}</span>
    </button>
  );

  const form = (
    <>
      {isInAppBrowser() && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm">
          <p className="font-semibold text-amber-800 mb-1">Opened from a social app?</p>
          <p className="text-muted">
            Tap the <strong className="text-fg">⋯ menu</strong> and choose <strong className="text-fg">Open in browser</strong> to
            sign in with Google.
          </p>
        </div>
      )}

      <div role="tablist" className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-xl bg-canvas border border-line">
        {[
          ['Sign in', false],
          ['Sign up', true],
        ].map(([label, signup]) => (
          <button
            key={label}
            role="tab"
            aria-selected={isSignup === signup}
            onClick={() => switchMode(signup)}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              isSignup === signup ? 'bg-surface text-fg shadow' : 'text-muted hover:text-fg'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => handleSocialLogin('google')}
        disabled={isLoading}
        className="btn-secondary w-full py-3"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        Continue with Google
      </button>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-line" />
        </div>
        <div className="relative flex justify-center">
          <span className="px-3 bg-surface text-xs uppercase tracking-wider text-subtle">or with email</span>
        </div>
      </div>

      {successMessage && (
        <div className="alert-success mb-4" role="status">
          <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5" />
          {successMessage}
        </div>
      )}
      {error && (
        <div className="alert-error mb-4" role="alert">
          <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
          {error}
        </div>
      )}
      {requiresVerification && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
          <p className="text-sm text-amber-800 mb-3">Didn’t get the email? Check spam, or send it again.</p>
          <button onClick={handleResendVerification} disabled={isResending} className="btn-secondary btn-sm w-full">
            <Send size={14} />
            {isResending ? 'Sending…' : 'Resend verification email'}
          </button>
        </div>
      )}

      <form onSubmit={handleEmailAuth} className="space-y-4" noValidate>
        {isSignup && (
          <div>
            <label htmlFor="login-name" className="label">Full name</label>
            <div className="relative">
              <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
              <input
                id="login-name"
                name="name"
                autoComplete="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Jane Doe"
                className="input pl-11"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="label">Email</label>
          <div className="relative">
            <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none" />
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="you@example.com"
              className="input pl-11"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="login-password" className="text-sm font-medium text-fg">Password</label>
            {!isSignup && (
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-xs font-medium text-brand-soft hover:underline"
              >
                Forgot password?
              </button>
            )}
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            value={formData.password}
            onChange={handleInputChange}
            placeholder="••••••••"
          />
          {isSignup && <p className="text-xs text-subtle mt-1.5">At least 6 characters</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary w-full py-3">
          {isLoading ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="text-xs text-subtle text-center mt-6">
        By continuing, you agree to our{' '}
        <button type="button" onClick={onShowTerms} className="text-muted underline-offset-2 hover:text-fg hover:underline">
          Terms
        </button>{' '}
        and{' '}
        <button type="button" onClick={onShowPrivacy} className="text-muted underline-offset-2 hover:text-fg hover:underline">
          Privacy Policy
        </button>
        .
      </p>

      <ForgotPassword isOpen={showForgotPassword} onClose={() => setShowForgotPassword(false)} />
    </>
  );

  if (embedded) {
    return (
      <div>
        {heading}
        {form}
        <div className="text-center mt-5">{footer}</div>
      </div>
    );
  }

  return (
    <AuthLayout subtitle="Your daily dose of QA & testing articles" footer={footer}>
      {form}
    </AuthLayout>
  );
}
