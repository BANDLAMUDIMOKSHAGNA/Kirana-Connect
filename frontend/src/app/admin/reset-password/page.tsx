'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../../../services/api';

function AdminResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const queryToken = searchParams.get('token');
    if (queryToken) {
      setToken(queryToken);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token.trim()) {
      setError('A valid administrator reset token is required.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Administrator password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      await api.resetPassword(token.trim(), newPassword);
      setSuccess(true);
      setTimeout(() => {
        router.push('/admin/login');
      }, 2500);
    } catch (err: any) {
      setError(err?.message || 'Password reset failed. Invalid or expired token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111927] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-8">
        <Link href="/" className="inline-flex items-center gap-2 mb-4 hover:opacity-95 transition-opacity">
          <div className="w-12 h-12 relative rounded-xl overflow-hidden border border-emerald-500/30 shadow-lg bg-white p-1">
            <Image
              src="/images/kirana-logo.jpg"
              alt="Kirana Connect Logo"
              fill
              className="object-contain"
            />
          </div>
          <div className="text-left">
            <div className="text-2xl font-bold tracking-tight text-white flex items-center">
              Kirana<span className="text-[#FF7A00]">Connect</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950 border border-emerald-800/80 px-2 py-0.5 rounded-full">
              Platform Administration
            </span>
          </div>
        </Link>
        <h2 className="text-2xl font-extrabold text-white">
          Reset Administrator Password
        </h2>
        <p className="mt-1 text-xs text-gray-400">
          Set a new root credential for governance console
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#1C2536] py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-gray-800">
          
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-900/40 border border-red-700/60 text-red-300 text-xs">
              {error}
            </div>
          )}

          {success ? (
            <div className="p-6 rounded-xl bg-emerald-950/70 border border-emerald-700 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white text-2xl flex items-center justify-center mx-auto mb-3 shadow">
                ✓
              </div>
              <h3 className="text-base font-bold text-white">Admin Password Updated!</h3>
              <p className="text-xs text-gray-300 mt-2">
                Your new superuser credentials are now active. Redirecting to admin login...
              </p>
              <div className="mt-4">
                <Link
                  href="/admin/login"
                  className="inline-block py-2 px-4 rounded-lg bg-[#159B65] text-white font-bold text-xs hover:bg-[#086B49] transition-colors"
                >
                  Proceed to Login
                </Link>
              </div>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1">
                  Reset Token *
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token here"
                  className="w-full px-3.5 py-2.5 bg-[#111927] border border-gray-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-[#159B65]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1">
                  New Admin Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 pr-10 bg-[#111927] border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-[#159B65]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-gray-400 hover:text-emerald-400 cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                  className="w-full px-3.5 py-2.5 bg-[#111927] border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-[#159B65]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl shadow-lg text-sm font-bold text-white bg-[#159B65] hover:bg-[#086B49] transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Updating Credentials...' : 'Save New Admin Password'}
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-gray-800 text-center">
            <Link href="/admin/login" className="text-xs text-gray-400 hover:text-emerald-400">
              ← Back to Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111927] flex items-center justify-center text-white">Loading...</div>}>
      <AdminResetPasswordContent />
    </Suspense>
  );
}
