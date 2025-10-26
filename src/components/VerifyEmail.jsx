import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

export default function VerifyEmail({ onVerified }) {
  const BACKEND_URL = import.meta.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app';
  
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const verifyEmail = async () => {
      // Get token from URL
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');

      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link. Please check your email.');
        return;
      }

      try {
        const response = await fetch(`${BACKEND_URL}/api/auth/verify-email?token=${token}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Verification failed');
        }

        // Success!
        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
        setUserData(data.user);

        // Store token and user data
        if (data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));

          // Redirect to app after 2 seconds
          setTimeout(() => {
            if (onVerified) {
              onVerified(data.user);
            } else {
              window.location.href = '/';
            }
          }, 2000);
        }
      } catch (err) {
        setStatus('error');
        setMessage(err.message);
      }
    };

    verifyEmail();
  }, [BACKEND_URL, onVerified]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0E1217] via-[#161B22] to-[#0E1217] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            QA <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#667eea] to-[#764ba2]">Daily</span>
          </h1>
        </div>

        {/* Verification Card */}
        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-8 shadow-2xl">
          {/* Verifying State */}
          {status === 'verifying' && (
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                <Loader className="text-[#667eea] animate-spin" size={64} />
              </div>
              <h2 className="text-2xl font-semibold text-white mb-4">
                Verifying Your Email...
              </h2>
              <p className="text-[#7D8590]">
                Please wait while we verify your email address.
              </p>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="text-green-400" size={48} />
                </div>
              </div>
              <h2 className="text-2xl font-semibold text-white mb-4">
                Email Verified! 🎉
              </h2>
              <p className="text-[#7D8590] mb-6">
                {message}
              </p>
              {userData && (
                <div className="bg-[#0E1217] border border-[#30363D] rounded-lg p-4 mb-6">
                  <p className="text-white font-medium mb-1">Welcome, {userData.name}!</p>
                  <p className="text-[#7D8590] text-sm">{userData.email}</p>
                </div>
              )}
              <p className="text-[#667eea] text-sm animate-pulse">
                Redirecting to your dashboard...
              </p>
            </div>
          )}

          {/* Error State */}
          {status === 'error' && (
            <div className="text-center">
              <div className="mb-6 flex justify-center">
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center">
                  <XCircle className="text-red-400" size={48} />
                </div>
              </div>
              <h2 className="text-2xl font-semibold text-white mb-4">
                Verification Failed
              </h2>
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
                <p className="text-red-400 text-sm">
                  {message}
                </p>
              </div>
              <div className="space-y-3">
                <p className="text-[#7D8590] text-sm">
                  This could happen if:
                </p>
                <ul className="text-[#7D8590] text-sm text-left space-y-1 mb-6">
                  <li>• The verification link has expired (24 hours)</li>
                  <li>• The link has already been used</li>
                  <li>• The link is invalid or incomplete</li>
                </ul>
                <a
                  href="/"
                  className="inline-block w-full bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:from-[#5568d3] hover:to-[#6a4291] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200"
                >
                  Go to Login Page
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Help Text */}
        <div className="text-center mt-6">
          <p className="text-[#7D8590] text-sm">
            Need help?{' '}
            <a href="mailto:support@qadaily.dev" className="text-[#667eea] hover:text-[#764ba2] transition-colors">
              Contact Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}