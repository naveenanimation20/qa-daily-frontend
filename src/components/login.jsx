import { useState } from 'react';
import { Github, Linkedin, Mail, Lock, User } from 'lucide-react';
import ForgotPassword from './ForgotPassword'; // Add this line

export default function Login({ onLogin }) {

    const [showForgotPassword, setShowForgotPassword] = useState(false); // Add this state  
  const BACKEND_URL = import.meta.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app';
  
  const [isSignup, setIsSignup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleEmailAuth = async () => {
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (isSignup && !formData.name) {
      setError('Please enter your name');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const endpoint = isSignup ? '/api/auth/register' : '/api/auth/login';
      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    setIsLoading(true);
    setError('');

    const width = 600;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    
    const popup = window.open(
      `${BACKEND_URL}/api/auth/${provider}`,
      'OAuth Login',
      `width=${width},height=${height},left=${left},top=${top}`
    );

    const handleMessage = (event) => {
      const { type, token, user } = event.data;
      
      if (type === 'oauth_success' && token && user) {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        onLogin(user);
        popup?.close();
        window.removeEventListener('message', handleMessage);
        setIsLoading(false);
      }
    };

    window.addEventListener('message', handleMessage);

    const checkPopup = setInterval(() => {
      if (popup?.closed) {
        clearInterval(checkPopup);
        window.removeEventListener('message', handleMessage);
        setIsLoading(false);
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Login was cancelled');
        }
      }
    }, 500);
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
            Your daily dose of QA & Testing articles
          </p>
        </div>

        {/* Login/Signup Card */}
        <div className="bg-[#161B22] border border-[#30363D] rounded-2xl p-8 shadow-2xl">
          {/* Toggle Tabs */}
          <div className="flex gap-2 mb-6 bg-[#0E1217] p-1 rounded-lg">
            <button
              onClick={() => {
                setIsSignup(false);
                setError('');
              }}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all ${
                !isSignup 
                  ? 'bg-[#667eea] text-white' 
                  : 'text-[#7D8590] hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setIsSignup(true);
                setError('');
              }}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all ${
                isSignup 
                  ? 'bg-[#667eea] text-white' 
                  : 'text-[#7D8590] hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <h2 className="text-2xl font-semibold text-white mb-6 text-center">
            {isSignup ? 'Create Account' : 'Welcome Back'}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Email/Password Form */}
          <div className="space-y-4 mb-6">
            {isSignup && (
              <div>
                <label className="block text-[#7D8590] text-sm font-medium mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7D8590]" size={20} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className="w-full bg-[#0E1217] border border-[#30363D] rounded-lg py-3 px-12 text-white placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[#7D8590] text-sm font-medium mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7D8590]" size={20} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="you@example.com"
                  className="w-full bg-[#0E1217] border border-[#30363D] rounded-lg py-3 px-12 text-white placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#7D8590] text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7D8590]" size={20} />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className="w-full bg-[#0E1217] border border-[#30363D] rounded-lg py-3 px-12 text-white placeholder-[#7D8590] focus:outline-none focus:border-[#667eea] transition-colors"
                />
              </div>
              {isSignup && (
                <p className="text-[#7D8590] text-xs mt-1">
                  At least 6 characters
                </p>
              )}
            </div>
            
            {/* Add this after password field: */}
            <button
             type="button"
             onClick={() => setShowForgotPassword(true)}
             className="text-[#667eea] hover:text-[#764ba2] text-sm transition-colors"
            >
             Forgot password?
            </button>          


            <button
              onClick={handleEmailAuth}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:from-[#5568d3] hover:to-[#6a4291] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : (isSignup ? 'Create Account' : 'Sign In')}
            </button>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#30363D]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-[#161B22] text-[#7D8590]">Or continue with</span>
            </div>
          </div>

          {/* Social Login Buttons */}
          <div className="space-y-3">
            <button
              onClick={() => handleSocialLogin('github')}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-[#21262D] hover:bg-[#30363D] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 border border-[#30363D] hover:border-[#484F58] group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Github size={20} className="group-hover:scale-110 transition-transform" />
              <span>GitHub</span>
            </button>

            <button
              onClick={() => handleSocialLogin('google')}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-gray-900 font-semibold py-3 px-6 rounded-xl transition-all duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Google</span>
            </button>

            {/* NEW: X (Twitter) Button */}
            <button
              onClick={() => handleSocialLogin('twitter')}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-black hover:bg-[#0F1419] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 border border-[#2F3336] hover:border-[#484F58] group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              <span>X (Twitter)</span>
            </button>

            <button
              onClick={() => handleSocialLogin('linkedin')}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-[#0A66C2] hover:bg-[#004182] text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Linkedin size={20} className="group-hover:scale-110 transition-transform" />
              <span>LinkedIn</span>
            </button>
          </div>

          <p className="text-[#7D8590] text-sm text-center mt-6">
            By continuing, you agree to our Terms & Privacy Policy
          </p>
        </div>

        {/* Quick Switch Link */}
        <div className="text-center mt-4">
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-[#7D8590] hover:text-[#667eea] text-sm transition-colors"
          >
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <span className="font-semibold text-[#667eea]">
              {isSignup ? 'Sign In' : 'Sign Up'}
            </span>
          </button>
        </div>
        </div>
          
        {/* Add at the end before closing div: */}
      <ForgotPassword 
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </div>
  );
}