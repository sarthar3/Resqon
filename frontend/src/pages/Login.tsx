import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks';

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, error } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!phone) {
      setFormError('Phone number is required');
      return;
    }

    if (!password) {
      setFormError('Password is required');
      return;
    }

    try {
      await login({ phone, password });
      const user = localStorage.getItem('auth_user');
      if (user) {
        const userData = JSON.parse(user);
        // Navigate based on role
        if (userData.role === 'citizen') {
          navigate('/citizen');
        } else if (userData.role === 'rescue' || userData.role === 'admin') {
          navigate('/rescue');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      // Error is handled by the store
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
        <div className="absolute top-1/2 right-0 w-72 h-72 bg-red-600/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Top gradient line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent"></div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          {/* Logo/Brand section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-orange-600 shadow-2xl mb-6">
              <span className="text-2xl font-black text-white">🚨</span>
            </div>
            <h1 className="text-4xl font-black text-white mb-2 tracking-tight">ResQon</h1>
            <p className="text-slate-400 text-sm font-medium">Emergency Response Network</p>
          </div>

          {/* Main card with glassmorphism */}
          <div className="backdrop-blur-2xl bg-slate-900/40 border border-slate-800/50 rounded-2xl p-8 shadow-2xl">
            {/* Heading */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
              <p className="text-slate-400 text-sm font-medium">Sign in to access emergency services</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Phone field */}
              <div className="relative group">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-red-500 transition">
                    📱
                  </div>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 focus:bg-slate-800/70 transition duration-300"
                    required
                  />
                  <div className={`absolute inset-0 rounded-xl pointer-events-none transition duration-300 ${
                    focusedField === 'phone' ? 'shadow-lg shadow-red-500/20' : ''
                  }`}></div>
                </div>
              </div>

              {/* Password field */}
              <div className="relative group">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-red-500 transition">
                    🔐
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl pl-12 pr-12 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500/50 focus:ring-2 focus:ring-red-500/20 focus:bg-slate-800/70 transition duration-300"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                  <div className={`absolute inset-0 rounded-xl pointer-events-none transition duration-300 ${
                    focusedField === 'password' ? 'shadow-lg shadow-red-500/20' : ''
                  }`}></div>
                </div>
              </div>

              {/* Error message */}
              {(error || formError) && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl text-sm font-medium flex items-start gap-3 animate-in fade-in duration-300">
                  <span className="text-lg mt-0.5">⚠️</span>
                  <span>{error || formError}</span>
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-red-500 via-red-600 to-orange-600 hover:from-red-400 hover:via-red-500 hover:to-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition duration-300 shadow-lg hover:shadow-xl hover:shadow-red-500/30 transform hover:scale-105 active:scale-95"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span> Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-gradient-to-r from-slate-700 to-transparent"></div>
                <span className="text-xs text-slate-500 font-medium">OR</span>
                <div className="flex-1 h-px bg-gradient-to-l from-slate-700 to-transparent"></div>
              </div>

              {/* Links section */}
              <div className="space-y-3">
                {/* Register link */}
                <Link
                  to="/auth/register"
                  className="w-full border-2 border-slate-700/50 hover:border-red-500/50 transition text-slate-300 hover:text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 group"
                >
                  <span>📝</span>
                  <span>Create New Account</span>
                </Link>

                {/* Forgot password link */}
                <div className="text-center">
                  <Link
                    to="/auth/forgot-password"
                    className="text-sm text-slate-400 hover:text-red-400 transition font-medium"
                  >
                    Forgot your password?
                  </Link>
                </div>
              </div>
            </form>
          </div>

          {/* Bottom link */}
          <div className="text-center mt-8">
            <Link
              to="/"
              className="text-slate-400 hover:text-slate-200 text-sm font-medium transition flex items-center justify-center gap-2"
            >
              <span>←</span> Back to home
            </Link>
          </div>

          {/* Footer info */}
          <div className="text-center mt-12 px-4">
            <p className="text-xs text-slate-500 font-medium">
              🔒 Your data is encrypted and secure
            </p>
          </div>
        </div>
      </div>

      {/* Bottom gradient line */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-500/50 to-transparent"></div>
    </div>
  );
}
