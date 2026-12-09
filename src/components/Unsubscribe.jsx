import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import AuthLayout from './ui/AuthLayout';
import api from '../services/api';

// Landing page for the "Unsubscribe" link in the Morning Brief email.
export default function Unsubscribe({ user }) {
  const [state, setState] = useState('working'); // working | done | error
  const [error, setError] = useState('');
  const [resubscribed, setResubscribed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) {
      setError('This link is missing its token. Open the newest email and try again.');
      setState('error');
      return;
    }
    api
      .unsubscribeDigest(token)
      .then(() => setState('done'))
      .catch((err) => {
        setError(err.message || 'We couldn’t unsubscribe you.');
        setState('error');
      });
  }, []);

  const resubscribe = async () => {
    try {
      await api.updateDigestSettings(true);
      setResubscribed(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthLayout
      subtitle="The Morning Brief"
      footer={
        <a href="/" className="text-sm font-semibold text-brand-soft hover:underline">
          Go to today’s front page
        </a>
      }
    >
      {state === 'working' && <p className="text-center text-muted">Updating your email settings…</p>}
      {state === 'error' && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          <span>
            {error} You can also turn the brief off under Account → Email.
          </span>
        </div>
      )}
      {state === 'done' && (
        <div className="text-center">
          <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Check size={22} />
          </span>
          <h2 className="headline text-2xl font-semibold">
            {resubscribed ? 'Welcome back.' : 'You’re unsubscribed.'}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {resubscribed
              ? 'The Morning Brief will be in your inbox tomorrow morning.'
              : 'No more Morning Brief emails. The front page is still here whenever you want it.'}
          </p>
          {user && !resubscribed && (
            <button onClick={resubscribe} className="btn-secondary mt-6 px-5">
              That was a mistake, keep sending it
            </button>
          )}
        </div>
      )}
    </AuthLayout>
  );
}
