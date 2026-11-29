import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Header from '../components/Header';

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, resetPassword, storeSettings } = useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        navigate(redirectTo, { replace: true });
      } else if (mode === 'register') {
        const res = await register({ email, password, fullName, phone });
        if (res?.session) {
          navigate(redirectTo, { replace: true });
        } else {
          setMessage('Account created! Please check your email to confirm, then sign in.');
          setMode('login');
        }
      } else {
        await resetPassword(email);
        setMessage('Password reset email sent. Check your inbox.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F6] animate-fade-in">
      <Header title={mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'} />

      <div className="flex-1 px-5 py-6 flex flex-col justify-center">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#71717A]">
            {storeSettings?.store_name || 'KOVA'}
          </p>
          <h2 className="text-2xl font-extrabold text-[#18181B] mt-1">
            {mode === 'login'
              ? 'Welcome back'
              : mode === 'register'
              ? 'Join KOVA'
              : 'Recover your account'}
          </h2>
          <p className="text-xs text-[#71717A] mt-1">
            {mode === 'login'
              ? 'Sign in to access your orders, addresses, and wishlist.'
              : mode === 'register'
              ? 'Create a customer account to start shopping.'
              : 'Enter your email and we will send a reset link.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <div className="relative">
                <User className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white border border-[#ECEAE4] text-sm text-[#18181B] focus:outline-none focus:border-[#18181B]"
                />
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white border border-[#ECEAE4] text-sm text-[#18181B] focus:outline-none focus:border-[#18181B]"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3.5" />
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white border border-[#ECEAE4] text-sm text-[#18181B] focus:outline-none focus:border-[#18181B]"
            />
          </div>

          {mode !== 'reset' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-3.5 rounded-2xl bg-white border border-[#ECEAE4] text-sm text-[#18181B] focus:outline-none focus:border-[#18181B]"
              />
            </div>
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMode('reset')}
                className="text-xs font-semibold text-[#71717A] hover:text-[#18181B]"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-2xl bg-[#18181B] text-white text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#27272A] disabled:opacity-50 mt-2"
          >
            <span>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#71717A]">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('register');
                }}
                className="font-bold text-[#18181B] underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
                className="font-bold text-[#18181B] underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
