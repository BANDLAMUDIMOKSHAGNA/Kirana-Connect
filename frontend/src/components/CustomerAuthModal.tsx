'use client';

import React, { useState } from 'react';
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  Lock, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Users, 
  LogIn, 
  UserPlus, 
  Sparkles,
  Loader2
} from 'lucide-react';
import { useAuth, CustomerUser } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'switch' | 'login' | 'register';
}

export const CustomerAuthModal: React.FC<CustomerAuthModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'switch'
}) => {
  const { 
    user: currentUser, 
    availableUsers, 
    switchUser, 
    login, 
    register, 
    isLoading, 
    error, 
    clearError 
  } = useAuth();
  const { language } = useLanguage();

  const [activeTab, setActiveTab] = useState<'switch' | 'login' | 'register'>(initialTab);
  
  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regTown, setRegTown] = useState('Hyderabad');

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTabChange = (tab: 'switch' | 'login' | 'register') => {
    setActiveTab(tab);
    clearError();
    setSuccessMessage(null);
  };

  const handleSelectUser = (u: CustomerUser) => {
    switchUser(u);
    setSuccessMessage(`Switched active customer to ${u.name}!`);
    setTimeout(() => {
      onClose();
      setSuccessMessage(null);
    }, 700);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier || !loginPassword) return;

    const success = await login(loginIdentifier, loginPassword);
    if (success) {
      setSuccessMessage('Logged in successfully!');
      setTimeout(() => {
        onClose();
        setSuccessMessage(null);
      }, 700);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone || !regPassword) return;

    const success = await register({
      name: regName,
      phone: regPhone,
      email: regEmail || undefined,
      password: regPassword,
      address: regAddress || undefined,
      town: regTown || 'Hyderabad'
    });

    if (success) {
      setSuccessMessage('Account created and logged in successfully!');
      setTimeout(() => {
        onClose();
        setSuccessMessage(null);
      }, 700);
    }
  };

  const fillQuickLogin = (phone: string, pass: string) => {
    setLoginIdentifier(phone);
    setLoginPassword(pass);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-balloon-in">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#086B49] to-[#159B65] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <User className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black leading-tight">Customer Account Portal</h2>
              <p className="text-[11px] text-emerald-100">Login, Register or Switch between Neighbourhood Profiles</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-200 bg-stone-50 px-5 pt-3 gap-2">
          <button
            onClick={() => handleTabChange('switch')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'switch'
                ? 'border-[#159B65] text-[#159B65]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Switch User</span>
          </button>
          <button
            onClick={() => handleTabChange('login')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'login'
                ? 'border-[#159B65] text-[#159B65]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </button>
          <button
            onClick={() => handleTabChange('register')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'register'
                ? 'border-[#159B65] text-[#159B65]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register New</span>
          </button>
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="mx-5 mt-4 p-3 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-5 mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-bold">{successMessage}</span>
          </div>
        )}

        {/* Tab Content Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {/* TAB 1: SWITCH USER */}
          {activeTab === 'switch' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-stone-700 uppercase tracking-wider">
                  Available Customer Profiles ({availableUsers.length})
                </span>
                <span className="text-[11px] text-stone-400">1-Click Instant Switch</span>
              </div>

              <div className="space-y-2.5">
                {availableUsers.map((u) => {
                  const isCurrent = currentUser?.id === u.id;
                  return (
                    <div
                      key={u.id}
                      onClick={() => handleSelectUser(u)}
                      className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-emerald-50/80 border-emerald-300 shadow-xs'
                          : 'bg-white hover:bg-stone-50 border-stone-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full font-black text-sm flex items-center justify-center shrink-0 ${
                          isCurrent 
                            ? 'bg-[#159B65] text-white shadow-xs' 
                            : 'bg-stone-200 text-stone-700'
                        }`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-xs sm:text-sm text-stone-900">{u.name}</h4>
                            {isCurrent && (
                              <span className="bg-[#159B65] text-white text-[9px] font-black px-2 py-0.2 rounded-full uppercase">
                                Active Now
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-500 flex items-center gap-2 mt-0.5">
                            <span>📞 {u.phone}</span>
                            {u.email && <span>• ✉️ {u.email}</span>}
                          </p>
                          <p className="text-[10px] text-stone-400 truncate max-w-[260px] sm:max-w-xs mt-0.5">
                            📍 {u.address || u.town || 'Hyderabad'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl transition shrink-0 ${
                          isCurrent
                            ? 'bg-emerald-200/60 text-emerald-900 cursor-default'
                            : 'bg-[#159B65] hover:bg-[#086B49] text-white'
                        }`}
                      >
                        {isCurrent ? 'Selected' : 'Switch'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                <span>Want to use another account?</span>
                <button
                  onClick={() => handleTabChange('login')}
                  className="font-bold text-[#159B65] hover:underline"
                >
                  Log In or Register →
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: LOGIN */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Phone Number or Email
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="9876543210 or rahul@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65] focus:ring-2 focus:ring-[#159B65]/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="password123"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65] focus:ring-2 focus:ring-[#159B65]/20"
                  />
                </div>
              </div>

              {/* Quick Fill Demo Credentials */}
              <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wide block">
                  Quick Demo Credentials:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => fillQuickLogin('9876543210', 'password123')}
                    className="bg-white hover:bg-emerald-50 text-[10px] font-semibold text-stone-700 px-2 py-1 rounded-md border border-stone-200 transition"
                  >
                    Rahul Sharma (9876543210)
                  </button>
                  <button
                    type="button"
                    onClick={() => fillQuickLogin('9849098490', 'password123')}
                    className="bg-white hover:bg-emerald-50 text-[10px] font-semibold text-stone-700 px-2 py-1 rounded-md border border-stone-200 transition"
                  >
                    Priya Reddy (9849098490)
                  </button>
                  <button
                    type="button"
                    onClick={() => fillQuickLogin('9866011223', 'password123')}
                    className="bg-white hover:bg-emerald-50 text-[10px] font-semibold text-stone-700 px-2 py-1 rounded-md border border-stone-200 transition"
                  >
                    Srinivas Rao (9866011223)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#159B65] hover:bg-[#086B49] text-white font-extrabold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying with Backend...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Login to Customer Account</span>
                  </>
                )}
              </button>

              <div className="text-center text-xs text-stone-500">
                <span>New to Kirana Connect? </span>
                <button
                  type="button"
                  onClick={() => handleTabChange('register')}
                  className="font-bold text-[#159B65] hover:underline"
                >
                  Create Account
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: REGISTER */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="10-digit mobile"
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="ramesh@example.com"
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Delivery Address & Town
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Flat / House No, Street, Landmark"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:border-[#159B65]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#159B65] hover:bg-[#086B49] text-white font-extrabold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting Backend & Creating Account...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Sign Up & Connect to Neighbourhood Kiranas</span>
                  </>
                )}
              </button>

              <div className="text-center text-xs text-stone-500">
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => handleTabChange('login')}
                  className="font-bold text-[#159B65] hover:underline"
                >
                  Log In
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
