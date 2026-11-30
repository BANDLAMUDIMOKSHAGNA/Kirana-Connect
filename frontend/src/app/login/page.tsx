'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  LogIn, 
  Phone, 
  Mail, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Loader2,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { useAuth, CustomerUser } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { user: currentUser, availableUsers, login, switchUser, isLoading, error, clearError } = useAuth();
  const { language } = useLanguage();

  const [activeMode, setActiveMode] = useState<'switch' | 'form'>('switch');
  const [identifier, setIdentifier] = useState('9876543210');
  const [password, setPassword] = useState('password123');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSwitch = (u: CustomerUser) => {
    switchUser(u);
    setSuccessMsg(`Switched to ${u.name}! Redirecting to profile...`);
    setTimeout(() => {
      router.push('/profile');
    }, 600);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) return;

    const ok = await login(identifier, password);
    if (ok) {
      setSuccessMsg('Logged in successfully! Redirecting...');
      setTimeout(() => {
        router.push('/profile');
      }, 600);
    }
  };

  const quickFill = (phone: string, pass: string) => {
    setIdentifier(phone);
    setPassword(pass);
    setActiveMode('form');
    clearError();
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 sm:px-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#086B49] to-[#159B65] p-6 text-white text-center">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
            <LogIn className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-xl font-black">Kirana Connect Customer Portal</h1>
          <p className="text-xs text-emerald-100 mt-1">
            Sign in or switch between verified local customer accounts
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex border-b border-stone-200 p-2 bg-stone-50 gap-2">
          <button
            onClick={() => { setActiveMode('switch'); clearError(); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMode === 'switch'
                ? 'bg-white text-[#086B49] shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>1-Click Switch ({availableUsers.length})</span>
          </button>
          <button
            onClick={() => { setActiveMode('form'); clearError(); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
              activeMode === 'form'
                ? 'bg-white text-[#086B49] shadow-xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Credentials Login</span>
          </button>
        </div>

        {/* Alerts */}
        <div className="p-6">
          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-[#086B49] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#159B65] shrink-0" />
              <span className="font-bold">{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Switch Tab */}
          {activeMode === 'switch' && (
            <div className="space-y-3">
              <p className="text-xs text-stone-500 mb-2">
                Select an active customer profile to instantly explore localized pricing and delivery:
              </p>
              {availableUsers.map((u) => {
                const isActive = currentUser?.id === u.id || currentUser?.phone === u.phone;
                return (
                  <div
                    key={u.id}
                    onClick={() => handleSwitch(u)}
                    className={`p-3.5 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between ${
                      isActive
                        ? 'border-[#159B65] bg-emerald-50/50 ring-1 ring-[#159B65]/20'
                        : 'border-stone-200 hover:border-emerald-300 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#159B65] text-white font-black text-sm flex items-center justify-center shadow-xs">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
                          <span>{u.name}</span>
                          {isActive && (
                            <span className="text-[10px] bg-[#159B65] text-white px-2 py-0.5 rounded-full font-bold">
                              Active
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-stone-500 font-mono mt-0.5">
                          +91 {u.phone}
                        </div>
                        <div className="text-[11px] text-stone-400 truncate max-w-[200px]">
                          {u.address || u.town}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-400" />
                  </div>
                );
              })}

              <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="text-stone-500">Need a new customer profile?</span>
                <Link
                  href="/register"
                  className="text-[#159B65] font-bold hover:underline flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up Here</span>
                </Link>
              </div>
            </div>
          )}

          {/* Form Login Tab */}
          {activeMode === 'form' && (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Phone Number or Email
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 9876543210 or rahul@gmail.com"
                    className="w-full pl-10 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-[#159B65] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter account password"
                    className="w-full pl-10 pr-3 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-900 focus:outline-none focus:border-[#159B65] focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Demo Quick Fill */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3 text-xs">
                <span className="font-bold text-amber-900 block mb-1.5">
                  ⚡ Demo Customer Accounts:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => quickFill('9876543210', 'password123')}
                    className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-200 rounded-lg text-[11px] font-bold text-amber-800 transition cursor-pointer"
                  >
                    Rahul Sharma (Madhapur)
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('9849098490', 'password123')}
                    className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-200 rounded-lg text-[11px] font-bold text-amber-800 transition cursor-pointer"
                  >
                    Priya Reddy (Jubilee Hills)
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('9866011223', 'password123')}
                    className="px-2.5 py-1 bg-white hover:bg-amber-100 border border-amber-200 rounded-lg text-[11px] font-bold text-amber-800 transition cursor-pointer"
                  >
                    Srinivas Rao (Guntur)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#159B65] hover:bg-[#086B49] text-white font-extrabold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in with Backend...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to Kirana Connect</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2 text-xs text-stone-500">
                Don&apos;t have an account?{' '}
                <Link href="/register" className="text-[#159B65] font-bold hover:underline">
                  Sign up here
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}