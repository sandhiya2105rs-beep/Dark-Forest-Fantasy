import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useStore } from '../store/StoreContext';

export default function AuthModal() {
  const { authModalOpen, continueAsGuest, signInCustomer, toggleAdminView } =
    useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [method, setMethod] = useState('email'); // 'email' | 'phone' | 'social'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('ananya.sharma@example.in');
  const [password, setPassword] = useState('••••••••');
  const [phone, setPhone] = useState('+91 98204 51120');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');

  if (!authModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (method === 'email') {
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      if (mode === 'register' && !name.trim()) {
        setError('Please enter your full name to register.');
        return;
      }
      signInCustomer({
        name: mode === 'register' ? name : 'Ananya Sharma',
        email,
        phone,
        authMethod: 'email',
        isNew: mode === 'register',
      });
      return;
    }

    if (method === 'phone') {
      if (!otpSent) {
        if (phone.trim().length < 8) {
          setError('Enter a valid phone number to receive an OTP.');
          return;
        }
        setOtpSent(true);
        setOtpCode('4829');
        return;
      }
      if (otpCode.trim().length < 4) {
        setError('Enter the 4-digit OTP sent to your phone (demo: 4829).');
        return;
      }
      signInCustomer({
        name: mode === 'register' ? name || 'Mobile Guest' : 'Ananya Sharma',
        email,
        phone,
        authMethod: 'phone-otp',
        isNew: mode === 'register',
      });
    }
  };

  const handleSocialSignIn = (provider) => {
    signInCustomer({
      name: mode === 'register' && name.trim() ? name : 'Ananya Sharma',
      email: provider === 'Google' ? 'ananya.sharma@gmail.com' : 'ananya.sharma@icloud.com',
      phone,
      authMethod: `social-${provider.toLowerCase()}`,
      isNew: false,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120905]/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#FBF7F2] border border-[#C89B3C]/35 shadow-2xl overflow-hidden">
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-[#1A0F0A] via-[#2C1810] to-[#1A0F0A] px-6 py-5 text-[#FBF7F2] flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#C89B3C] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cacao Atelier Member Access</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
              {mode === 'login' ? 'Welcome Back, Connoisseur' : 'Join the Atelier'}
            </h2>
            <p className="text-xs text-[#E8D5A7]/80 mt-0.5">
              Sign in for saved gifting addresses, allergy filters & Tasting Club perks.
            </p>
          </div>
          <button
            type="button"
            onClick={continueAsGuest}
            aria-label="Continue as Guest"
            className="text-[#E8D5A7]/70 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Login / Register Switch */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EFE6DA] border border-[#D8CBB8]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#2C1810] text-[#FBF7F2] shadow-sm'
                  : 'text-[#5B4134] hover:text-[#2C1810]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#2C1810] text-[#FBF7F2] shadow-sm'
                  : 'text-[#5B4134] hover:text-[#2C1810]'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Auth Method Selector */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'email', label: 'Email', icon: Mail },
              { id: 'phone', label: 'Phone OTP', icon: Phone },
              { id: 'social', label: 'Social Sign-In', icon: KeyRound },
            ].map((item) => {
              const Icon = item.icon;
              const active = method === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMethod(item.id);
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#C89B3C]/15 border-[#C89B3C] text-[#2C1810]'
                      : 'bg-white border-[#E5DACB] text-[#6B5344] hover:border-[#C89B3C]/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Email / Phone Forms */}
          {method !== 'social' ? (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#46281C] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCCFBE] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
              )}

              {method === 'email' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#46281C] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCCFBE] text-sm focus:outline-none focus:border-[#C89B3C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#46281C] mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCCFBE] text-sm focus:outline-none focus:border-[#C89B3C]"
                    />
                  </div>
                </>
              )}

              {method === 'phone' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#46281C] mb-1">
                      Mobile Number (India)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98204 51120"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DCCFBE] text-sm focus:outline-none focus:border-[#C89B3C]"
                    />
                  </div>
                  {otpSent && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-[#46281C]">
                          Enter 4-Digit OTP
                        </label>
                        <span className="text-[11px] text-emerald-700 font-medium inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Demo OTP: 4829
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="4829"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C89B3C] text-sm tracking-[0.35em] font-semibold focus:outline-none"
                      />
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#2C1810] hover:bg-[#3F2419] text-[#FBF7F2] font-semibold text-sm flex items-center justify-center gap-2 transition shadow-sm cursor-pointer"
              >
                <span>
                  {method === 'phone' && !otpSent
                    ? 'Send Verification OTP'
                    : mode === 'login'
                      ? 'Sign In to Customer Account'
                      : 'Create Customer Account'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="space-y-2.5 py-1">
              <button
                type="button"
                onClick={() => handleSocialSignIn('Google')}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F3ECE3] border border-[#DCCFBE] text-sm font-semibold text-[#2C1810] flex items-center justify-center gap-2.5 transition cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-[#EA4335] text-white text-xs font-bold flex items-center justify-center">
                  G
                </span>
                <span>Continue with Google</span>
              </button>
              <button
                type="button"
                onClick={() => handleSocialSignIn('Apple')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1A0F0A] hover:bg-[#2C1810] text-sm font-semibold text-[#FBF7F2] flex items-center justify-center gap-2.5 transition cursor-pointer"
              >
                <span className="text-base leading-none"></span>
                <span>Continue with Apple</span>
              </button>
            </div>
          )}

          {/* Guest + Demo Shortcuts */}
          <div className="pt-3 border-t border-[#E5DACB] space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={continueAsGuest}
                className="py-2.5 px-3.5 rounded-xl bg-[#F3ECE3] hover:bg-[#E7DDD0] border border-[#D8CBB8] text-[#2C1810] text-xs font-semibold transition cursor-pointer"
              >
                Continue as Guest
              </button>
              <button
                type="button"
                onClick={() =>
                  signInCustomer({
                    name: 'Ananya Sharma',
                    email: 'ananya.sharma@example.in',
                    phone: '+91 98204 51120',
                    authMethod: 'demo',
                    isNew: false,
                  })
                }
                className="py-2.5 px-3.5 rounded-xl bg-[#C89B3C]/20 hover:bg-[#C89B3C]/30 border border-[#C89B3C]/50 text-[#2C1810] text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#8C641D]" />
                <span>Quick Demo: Ananya</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#7D6353] pt-1">
              <span>All customer & order state persists locally in your browser.</span>
              <button
                type="button"
                onClick={() => {
                  continueAsGuest();
                  toggleAdminView(true);
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#8C641D] hover:underline cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Open /admin</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
