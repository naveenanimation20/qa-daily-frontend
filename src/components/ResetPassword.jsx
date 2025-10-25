import { useState, useEffect } from 'react';
import { Lock, Check, AlertCircle } from 'lucide-react';

export default function ResetPassword() {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const BACKEND_URL = import.meta.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app';

  useEffect(() => {
    // Get token from URL query params
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setError('Invalid reset link');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/user/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          newPassword
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          window.location.href = '/';
        }, 3000);
      } else {
        setError(data.error || 'Failed to reset password');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0E1217] via-[#161B22] to-[#0E1217] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            QA <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#667eea] to-[#764ba2]">Daily</span>
          </h1>
          <p className="text-[#7D8590] text-lg">
            Reset your password
          </p>
        </div>

        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-8 shadow-2xl">
          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <h2 className="text-2xl font-semibold text-white text-center mb-6">
                Create New Password
              </h2>

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                  <AlertCircle size={20} />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-[#7D8590] text-sm font-medium mb-2">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7D8590]" size={20} />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength="6"
                    required
                    className="w-full bg-[#0E1217] border border-[#30363D] rounded-lg py-3 px-12 text-white placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] transition-colors"
                  />
                </div>
                <p className="text-[#7D8590] text-xs mt-1">
                  At least 6 characters
                </p>
              </div>

              <div>
                <label className="block text-[#7D8590] text-sm font-medium mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7D8590]" size={20} />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    minLength="6"
                    required
                    className="w-full bg-[#0E1217] border border-[#30363D] rounded-lg py-3 px-12 text-white placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !token}
                className="w-full bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:from-[#5568d3] hover:to-[#6a4291] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          ) : (
            <div className="text-center py-4">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={40} className="text-green-500" />
              </div>
              <h3 className="text-2xl font-semibold text-[#E1E7EF] mb-2">
                Password Reset Successful!
              </h3>
              <p className="text-[#7D8590] mb-4">
                Your password has been reset successfully.
              </p>
              <p className="text-[#7D8590] text-sm">
                Redirecting to login...
              </p>
            </div>
          )}
        </div>

        <div className="text-center mt-4">
          <a
            href="/"
            className="text-[#7D8590] hover:text-[#667eea] text-sm transition-colors"
          >
            <span className="font-semibold text-[#667eea]">
              Back to Login
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}