'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  Zap, 
  Key, 
  Sliders, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('admin@kiranaconnect.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const executeLogin = async (ident: string, pass: string) => {
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const data = await api.adminLogin(ident.trim(), pass);
      const userRole = data.user?.role || data.role;

      // Validate super admin role
      if (userRole !== 'admin') {
        throw new Error('Access denied. Administrator privileges required.');
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('kc_admin_token', data.access_token || 'mock_token_admin_1');
        localStorage.setItem('kc_admin_user', JSON.stringify(data.user || { name: 'Admin', role: 'admin' }));
      }

      setSuccessMsg(`Welcome, ${data.user?.name || 'Administrator'}! Opening Governance Console...`);
      setTimeout(() => {
        router.push('/admin');
      }, 500);
    } catch (err: any) {
      console.error('Admin login error:', err);
      setError(err?.message || 'Invalid administrator credentials. Access restricted.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeLogin(identifier, password);
  };

  const handleFillDemo = () => {
    setIdentifier('admin@kiranaconnect.in');
    setPassword('admin123');
    setError(null);
  };

  const handleInstantLogin = async () => {
    setIdentifier('admin@kiranaconnect.in');
    setPassword('admin123');
    await executeLogin('admin@kiranaconnect.in', 'admin123');
  };

  return (
    <div className="min-h-screen bg-[#111927] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-3 hover:opacity-95 transition-opacity">
          <div className="w-11 h-11 relative rounded-xl overflow-hidden border border-emerald-500/30 shadow-lg bg-white p-1">
            <Image
              src="/images/kirana-logo-clean.png"
              alt="Kirana Connect Logo"
              fill
              className="object-contain"
            />
          </div>
          <div className="text-left">
            <div className="text-2xl font-black tracking-tight text-white flex items-center">
              Kirana<span className="text-[#FF7A00]">Connect</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950 border border-emerald-800/80 px-2 py-0.5 rounded-full">
              Platform Administration
            </span>
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-white">
          Platform Governance Console
        </h2>
        <p className="mt-1 text-xs text-gray-400">
          Authorized personnel only • Store verification, Khata oversight &amp; platform telemetry
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-[#1C2536] py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-gray-800">
          
          {/* Quick Demo Access Panel */}
          <div className="mb-6 p-4 bg-emerald-950/60 border border-emerald-800/50 rounded-2xl">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-black text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Authorized Admin Credentials</span>
              </div>
              <span className="text-[10px] bg-emerald-900 text-emerald-200 px-2 py-0.5 rounded-full font-bold">
                Platform Superuser
              </span>
            </div>

            <div className="text-xs text-stone-300 space-y-1 mb-3">
              <div className="font-mono text-[11px] text-emerald-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                <span>admin@kiranaconnect.in</span>
                <span className="text-gray-500">•</span>
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>9000000000</span>
              </div>
              <div className="font-mono text-[11px] text-gray-400 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-400" />
                <span>Password: <strong className="text-white">admin123</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-emerald-900/60">
              <button
                type="button"
                onClick={handleFillDemo}
                className="flex-1 py-1.5 px-3 text-[11px] font-bold text-emerald-200 bg-emerald-900/80 hover:bg-emerald-800 border border-emerald-700/60 rounded-xl transition cursor-pointer text-center"
              >
                Autofill Credentials
              </button>
              <button
                type="button"
                onClick={handleInstantLogin}
                className="flex-1 py-1.5 px-3 text-[11px] font-black text-white bg-[#159B65] hover:bg-[#086B49] rounded-xl transition cursor-pointer flex items-center justify-center gap-1 shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>1-Click Instant Login</span>
              </button>
            </div>
          </div>

          {/* Success Alert */}
          {successMsg && (
            <div className="mb-6 p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="font-bold">{successMsg}</span>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-red-950/80 border border-red-700/80 text-red-300 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-red-200 text-sm">Access Denied</div>
                <div className="mt-0.5 leading-relaxed">{error}</div>
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-gray-300 mb-1">
                Admin Email or Mobile Number
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  id="admin-email"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="admin@kiranaconnect.in or 9000000000"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#111927] border border-gray-700 rounded-xl text-xs font-medium text-white placeholder-gray-500 focus:outline-none focus:border-[#159B65] focus:ring-1 focus:ring-[#159B65] transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Password
                </label>
                <Link
                  href="/admin/forgot-password"
                  className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-3" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-12 py-2.5 bg-[#111927] border border-gray-700 rounded-xl text-xs font-medium text-white placeholder-gray-500 focus:outline-none focus:border-[#159B65] focus:ring-1 focus:ring-[#159B65] transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-bold text-gray-400 hover:text-emerald-400 cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl shadow-lg text-xs font-black text-white bg-[#159B65] hover:bg-[#086B49] focus:outline-none focus:ring-2 focus:ring-[#159B65] transition-all disabled:opacity-50 cursor-pointer flex justify-center items-center gap-2 active:scale-98"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Authenticating Superuser...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Authorize &amp; Enter Admin Console</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Security policy note */}
          <div className="mt-6 pt-5 border-t border-gray-800 text-center">
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Public self-registration for administrators is strictly disabled. New administrative accounts can only be provisioned by super-administrators via CLI or backend migration scripts.
            </p>
          </div>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs text-gray-400 hover:text-emerald-400 transition-colors inline-flex items-center gap-1"
          >
            ← Back to Customer Shopping Website
          </Link>
        </div>
      </div>
    </div>
  );
}