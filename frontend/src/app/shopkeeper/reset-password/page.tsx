'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../../../services/api';

function ResetPasswordContent() {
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
      setError('A valid password reset token is required.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match. Please re-type your new password.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      await api.resetPassword(token.trim(), newPassword);
      setSuccess(true);
      setTimeout(() => {
        router.push('/shopkeeper/login');
      }, 2500);
    } catch (err: any) {
      setError(err?.message || 'Password reset failed. The token may be expired or invalid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8F6] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <Link href="/" className="inline-flex items-center gap-2 mb-3 hover:opacity-95 transition-opacity">
          <div className="w-12 h-12 relative rounded-xl overflow-hidden border border-[#159B65]/20 shadow-sm bg-white p-1">
            <Image
              src="/images/kirana-logo.jpg"
              alt="Kirana Connect Logo"
              fill
              className="object-contain"
            />
          </div>
          <div className="text-left">
            <div className="text-2xl font-bold tracking-tight text-[#0F2C59] flex items-center">
              Kirana<span className="text-[#FF7A00]">Connect</span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#159B65] bg-[#159B65]/10 px-2 py-0.5 rounded-full">
              Merchant Security
            </span>
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252B29]">
          Set New Shopkeeper Password
        </h2>
        <p className="mt-2 text-sm text-[#4E5B56]">
          Create a secure password for your Kirana Connect merchant dashboard
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-2xl border border-emerald-100">
          
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <div>
                <div className="font-semibold">Reset Error</div>
                <div className="mt-0.5 text-xs">{error}</div>
              </div>
            </div>
          )}

          {success ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white text-2xl flex items-center justify-center mx-auto mb-3 shadow">
                ✓
              </div>
              <h3 className="text-lg font-bold text-[#086B49]">Password Changed Successfully!</h3>
              <p className="text-xs text-[#252B29] mt-2">
                Your shopkeeper account password has been updated. Redirecting to login...
              </p>
              <div className="mt-4">
                <Link
                  href="/shopkeeper/login"
                  className="inline-block py-2 px-4 rounded-lg bg-[#159B65] text-white font-bold text-xs hover:bg-[#086B49] transition-colors"
                >
                  Click Here If Not Redirected
                </Link>
              </div>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-semibold text-[#252B29] mb-1">
                  Reset Token *
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token here"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252B29] mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2.5 pr-10 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-gray-500 hover:text-[#159B65]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#252B29] mb-1">
                  Confirm New Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-[#159B65] hover:bg-[#086B49] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    'Confirm and Save New Password'
                  )}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-100 text-center">
            <Link
              href="/shopkeeper/login"
              className="text-xs font-bold text-[#159B65] hover:text-[#086B49] transition-colors"
            >
              ← Back to Merchant Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ShopkeeperResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F8F6] flex items-center justify-center">Loading...</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
