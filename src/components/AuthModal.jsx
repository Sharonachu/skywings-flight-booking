import React, { useState, useEffect } from 'react';
import {
  X,
  Plane,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBooking } from '../context/BookingContext';
import { loginUser, signupUser, socialLogin } from '../services/api';

export default function AuthModal() {
  const { authModal, closeAuthModal, handleLogin } = useBooking();

  const [tab, setTab] = useState(authModal.tab || 'login'); // 'login' | 'signup'

  useEffect(() => {
    if (authModal.tab) {
      setTab(authModal.tab);
      setError('');
      setSuccess('');
    }
  }, [authModal.tab, authModal.isOpen]);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [joinClub, setJoinClub] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);

  if (!authModal.isOpen) return null;

  // Auto-fill demo credentials for immediate frictionless testing
  const handleFillDemo = (type) => {
    setError('');
    setSuccess('');
    if (type === 'sharon') {
      setLoginEmail('sharon@example.com');
      setLoginPassword('password123');
    } else {
      setLoginEmail('demo@skywings.com');
      setLoginPassword('demo123');
    }
  };

  // Password strength calculator
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: '', color: '' };
    if (pass.length < 6) return { label: 'Too short', color: 'bg-rose-500 w-1/4' };
    if (pass.length < 9) return { label: 'Medium', color: 'bg-amber-500 w-2/4' };
    return { label: 'Strong', color: 'bg-emerald-500 w-full' };
  };

  const strength = getPasswordStrength(signupPassword);

  // Handle Login submission
  const handleSubmitLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError('Please provide your email and password.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await loginUser(loginEmail, loginPassword);
      setSuccess(data.message || 'Login successful!');
      handleLogin(data.user, data.token);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      setTimeout(() => {
        closeAuthModal();
      }, 700);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Signup submission
  const handleSubmitSignup = async (e) => {
    e.preventDefault();
    if (!agreeTerms) {
      setError('Please agree to the SkyWings Terms & Conditions.');
      return;
    }
    if (signupPassword !== signupConfirm) {
      setError('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await signupUser({
        name: signupName,
        email: signupEmail,
        phone: signupPhone,
        password: signupPassword,
        joinClub
      });

      setSuccess(data.message || 'Account created successfully!');
      handleLogin(data.user, data.token);

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });

      setTimeout(() => {
        closeAuthModal();
      }, 900);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Social Login (Google / Apple)
  const handleSocialSignIn = async (provider) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const data = await socialLogin(provider);
      setSuccess(data.message);
      handleLogin(data.user, data.token);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      setTimeout(() => {
        closeAuthModal();
      }, 700);
    } catch (err) {
      setError(err.message || 'Social sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[92vh]">
        {/* Header with SkyWings Branding & Close button */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white flex items-center justify-between flex-shrink-0 relative">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
              <Plane className="w-5 h-5 text-sky-300 transform -rotate-45" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">SkyWings Account</h3>
              <p className="text-[11px] text-blue-200">
                Frequent flyer benefits, saved trips & instant check-in
              </p>
            </div>
          </div>

          <button
            onClick={closeAuthModal}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher: Sign In vs Create Account */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 dark:bg-slate-800/80 m-4 mb-2 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setError('');
              setSuccess('');
            }}
            className={`py-2 text-xs font-bold rounded-xl transition-all ${
              tab === 'login'
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-sky-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('signup');
              setError('');
              setSuccess('');
            }}
            className={`py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              tab === 'signup'
                ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-sky-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Create Account</span>
            <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300">
              +1K Pts
            </span>
          </button>
        </div>

        {/* Modal Scrollable Form Body */}
        <div className="p-6 pt-2 overflow-y-auto space-y-4">
          {/* Notifications */}
          {error && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* TAB 1: SIGN IN */}
          {tab === 'login' && (
            <form onSubmit={handleSubmitLogin} className="space-y-3.5">
              {/* Demo 1-Click Fast Fill Pills */}
              <div className="p-3 bg-blue-50/70 dark:bg-slate-800/60 rounded-2xl border border-blue-100 dark:border-slate-700">
                <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-300 block mb-1.5">
                  ⚡ 1-Click Demo Accounts:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleFillDemo('sharon')}
                    className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:border-blue-500 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <span>🌟 Sharon (Gold Member)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFillDemo('demo')}
                    className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:border-blue-500 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <span>👤 Demo User</span>
                  </button>
                </div>
              </div>

              {/* Email / Username Input */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                  Email Address or Mobile Number
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3" />
                  <input
                    type="text"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. sharon@example.com"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotSent(true)}
                    className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-10 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {forgotSent && (
                <div className="p-2.5 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl text-xs text-sky-800 dark:text-sky-300">
                  Password reset simulation link dispatched to <strong>{loginEmail || 'your email'}</strong>. Use password: <code>password123</code>.
                </div>
              )}

              {/* Remember Me */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800"
                />
                <label htmlFor="remember" className="text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  Remember me on this browser
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Sign In to SkyWings</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* TAB 2: SIGN UP */}
          {tab === 'signup' && (
            <form onSubmit={handleSubmitSignup} className="space-y-3">
              {/* Full Name */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                  Full Name (as on Passport/ID) *
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-slate-400 absolute left-3" />
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="e.g. Sharon Roy"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                  Email Address *
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3" />
                  <input
                    type="email"
                    required
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="e.g. sharon@example.com"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Mobile Phone (Optional) */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                  Mobile Number (for Flight SMS alerts)
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3" />
                  <input
                    type="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Password & Confirm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-400 block mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={signupConfirm}
                    onChange={(e) => setSignupConfirm(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Password strength indicator */}
              {signupPassword && (
                <div className="space-y-1">
                  <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${strength.color}`}></div>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    Strength: <strong className="text-slate-700 dark:text-slate-200">{strength.label}</strong>
                  </span>
                </div>
              )}

              {/* Join SkyWings Club Perk */}
              <div className="p-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl flex items-start gap-2.5 text-xs">
                <input
                  type="checkbox"
                  id="joinClub"
                  checked={joinClub}
                  onChange={(e) => setJoinClub(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-amber-600 rounded border-amber-300"
                />
                <label htmlFor="joinClub" className="cursor-pointer">
                  <span className="font-extrabold text-amber-900 dark:text-amber-200 block">
                    ✨ Join SkyWings Club (Free)
                  </span>
                  <span className="text-amber-700 dark:text-amber-400 text-[11px]">
                    Receive <strong>1,000 complimentary bonus miles</strong>, free seat selection discounts & members-only flight sales.
                  </span>
                </label>
              </div>

              {/* Agree Terms */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-600 dark:bg-slate-800"
                />
                <label htmlFor="terms" className="text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  I agree to the <span className="text-blue-600 dark:text-blue-400 underline">Terms of Service</span> and <span className="text-blue-600 dark:text-blue-400 underline">Privacy Policy</span>.
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Create Free Account (+1,000 Pts)</span>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Social Sign-In Divider */}
          <div className="pt-2">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
              <span className="flex-shrink mx-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Or Continue With
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={() => handleSocialSignIn('google')}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialSignIn('apple')}
                className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4 fill-current text-slate-900 dark:text-white" viewBox="0 0 170 170">
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.67-7.85-11.96-14.41-6.72-10.37-12.06-21.72-16.03-34.05-3.97-12.33-5.96-23.75-5.96-34.27 0-14.91 3.82-27.42 11.45-37.52 7.63-10.1 17.18-15.35 28.66-15.75 4.36 0 9.29 1.13 14.78 3.39 5.5 2.27 9.38 3.4 11.66 3.4 2.29 0 6.39-1.19 12.3-3.57 5.9-2.38 10.9-3.4 15-3.07 10.83.67 19.8 4.67 26.9 12.02-9.59 5.86-14.28 14.07-14.07 24.63.21 8.35 3.36 15.26 9.45 20.73 6.09 5.48 13.37 8.5 21.84 9.07-2.35 7.16-5.39 14.34-9.13 21.54zM119.22 31.84c0-7.23 2.66-14.15 7.98-20.76 5.33-6.61 11.83-10.74 19.51-12.39.22 1.05.33 2.05.33 3 0 7.17-2.73 14.14-8.19 20.91-5.46 6.77-12.01 10.71-19.63 11.82 0-.86 0-1.72 0-2.58z" />
                </svg>
                <span>Apple ID</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer Note */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>256-Bit SSL Encrypted Account</span>
          </div>

          <button
            onClick={() => {
              setTab(tab === 'login' ? 'signup' : 'login');
              setError('');
              setSuccess('');
            }}
            className="font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            {tab === 'login' ? 'Create new account' : 'Already have account?'}
          </button>
        </div>
      </div>
    </div>
  );
}
