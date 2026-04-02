import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks';
import { motion } from 'framer-motion';
import { isValidPhone } from '@/utils/helpers';

export default function Register() {
  const navigate = useNavigate();
  const { register, isLoading, error: authError } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'citizen',
    department: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [focusedField, setFocusedField] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!isValidPhone(formData.phone)) newErrors.phone = 'Valid phone is required';
    if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';
    if (formData.role === 'rescue' && !formData.department)
      newErrors.department = 'Department is required for rescue personnel';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await register({
        name: formData.name,
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
        department: formData.role === 'rescue' ? formData.department : undefined,
      });

      // Navigate based on role
      setTimeout(() => {
        if (formData.role === 'citizen') {
          navigate('/citizen');
        } else if (formData.role === 'rescue' || formData.role === 'admin') {
          navigate('/rescue');
        } else {
          navigate('/');
        }
      }, 1500);
    } catch (err: any) {
      // Error is handled by the store
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden flex items-center justify-center p-4">
      {/* Animated background orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-red-500/20 rounded-full blur-3xl animate-pulse"></div>
      {/* @ts-ignore */}
      <div 
        className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" 
        // @ts-ignore
        // eslint-disable-next-line
        style={{ animationDelay: '1s' }}
      ></div>
      {/* @ts-ignore */}
      <div 
        className="absolute top-1/2 left-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" 
        // @ts-ignore
        // eslint-disable-next-line
        style={{ animationDelay: '2s' }}
      ></div>

      {/* Form Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-2xl relative z-10"
      >
        {/* Glassmorphism Card */}
        <div className="backdrop-blur-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-3xl p-8 md:p-12 shadow-2xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
              Join RescueAI
            </h1>
            <p className="text-gray-300">Create your account and help save lives</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-white mb-3">
                🎯 I am a
              </label>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: 'citizen', label: 'Citizen', icon: '👤' },
                  { value: 'rescue', label: 'Rescue Personnel', icon: '🚑' },
                ].map((option) => (
                  <motion.button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: option.value })}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.role === option.value
                        ? 'border-red-500 bg-red-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <p className="text-white font-semibold mt-2">{option.label}</p>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <motion.div
              animate={{
                boxShadow:
                  focusedField === 'name'
                    ? '0 0 20px rgba(239, 68, 68, 0.3)'
                    : '0 0 0px rgba(239, 68, 68, 0)',
              }}
              className="relative"
            >
              <label className="block text-sm font-semibold text-white mb-2">👤 Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={formData.name}
                onChange={handleChange}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField('')}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none transition-all"
              />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </motion.div>

            {/* Phone Number */}
            <motion.div
              animate={{
                boxShadow:
                  focusedField === 'phone'
                    ? '0 0 20px rgba(239, 68, 68, 0.3)'
                    : '0 0 0px rgba(239, 68, 68, 0)',
              }}
              className="relative"
            >
              <label className="block text-sm font-semibold text-white mb-2">📱 Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
                onFocus={() => setFocusedField('phone')}
                onBlur={() => setFocusedField('')}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none transition-all"
              />
              {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
            </motion.div>

            {/* Department (if rescue) */}
            {formData.role === 'rescue' && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
              >
                <label className="block text-sm font-semibold text-white mb-2">🏢 Department</label>
                <input
                  type="text"
                  name="department"
                  placeholder="Fire Department, Police, Ambulance"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none transition-all"
                />
                {errors.department && <p className="text-red-400 text-xs mt-1">{errors.department}</p>}
              </motion.div>
            )}

            {/* Password */}
            <motion.div
              animate={{
                boxShadow:
                  focusedField === 'password'
                    ? '0 0 20px rgba(239, 68, 68, 0.3)'
                    : '0 0 0px rgba(239, 68, 68, 0)',
              }}
              className="relative"
            >
              <label className="block text-sm font-semibold text-white mb-2">🔐 Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="At least 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField('')}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </motion.div>

            {/* Confirm Password */}
            <motion.div
              animate={{
                boxShadow:
                  focusedField === 'confirmPassword'
                    ? '0 0 20px rgba(239, 68, 68, 0.3)'
                    : '0 0 0px rgba(239, 68, 68, 0)',
              }}
              className="relative"
            >
              <label className="block text-sm font-semibold text-white mb-2">🔐 Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField('')}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-red-500 focus:outline-none transition-all pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                >
                  {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>
              )}
            </motion.div>

            {/* Error Message */}
            {authError && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-start gap-3"
              >
                <span className="text-xl">⚠️</span>
                <p className="text-red-400 text-sm">{authError}</p>
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold text-lg hover:shadow-2xl hover:shadow-red-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Creating Account...
                </span>
              ) : (
                '✅ Create Account'
              )}
            </motion.button>

            {/* Divider */}
            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-400">OR</span>
              </div>
            </div>

            {/* Sign In Link */}
            <div className="text-center">
              <p className="text-gray-300">
                Already have an account?{' '}
                <Link
                  to="/auth/login"
                  className="text-red-400 hover:text-red-300 font-semibold transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* Security Badge */}
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400 pt-2">
              <span>🔒</span>
              <span>Your data is encrypted and secure</span>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
