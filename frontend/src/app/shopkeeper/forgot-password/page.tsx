'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';

export default function ShopkeeperForgotPasswordPage() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState('venkat@srilakshmi.in');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const res = await api.forgotPassword(emailOrPhone);
      setSuccess(res.message || 'Password reset link and OTP generated successfully.');
      if (res.reset_token) {
        setResetToken(res.reset_token);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to request password recovery. Please check your details.');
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
          Recover Shopkeeper Password
        </h2>
        <p className="mt-2 text-sm text-[#4E5B56]">
          Enter your registered merchant email or phone to receive a secure password reset link
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-2xl border border-emerald-100">
          
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-3">
              <span className="text-xl">⚠️</span>
              <div>
                <div className="font-semibold">Recovery Request Error</div>
                <div className="mt-0.5 text-xs">{error}</div>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-[#086B49] text-sm">
              <div className="flex items-center gap-2 font-bold mb-1">
                <span>✓</span> {success}
              </div>
              <p className="text-xs text-[#252B29] mt-2">
                A verification token has been issued for your registered store credentials.
              </p>
              {resetToken && (
                <div className="mt-4 p-3 bg-white rounded-lg border border-emerald-300">
                  <div className="text-[11px] text-gray-500 font-semibold mb-1">Secure Reset Token:</div>
                  <code className="text-xs font-mono font-bold text-[#159B65] break-all">{resetToken}</code>
                  <div className="mt-3">
                    <Link
                      href={`/shopkeeper/reset-password?token=${encodeURIComponent(resetToken)}`}
                      className="block text-center py-2 px-3 rounded-lg bg-[#159B65] text-white font-bold text-xs hover:bg-[#086B49] transition-colors"
                    >
                      Continue to Set New Password →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {!success && (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="emailOrPhone" className="block text-sm font-semibold text-[#252B29]">
                  Registered Merchant Email or Phone
                </label>
                <div className="mt-1.5">
                  <input
                    id="emailOrPhone"
                    name="emailOrPhone"
                    type="text"
                    required
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="e.g. venkat@srilakshmi.in or 9848012345"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-[#159B65] focus:outline-none"
                  />
                </div>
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
                      Generating Recovery Token...
                    </>
                  ) : (
                    'Send Password Reset Instructions'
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
