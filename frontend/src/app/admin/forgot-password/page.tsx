'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '../../../services/api';

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('admin@kiranaconnect.in');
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
      const res = await api.forgotPassword(email);
      setSuccess(res.message || 'Recovery token generated for administrator account.');
      if (res.reset_token) {
        setResetToken(res.reset_token);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to process admin recovery request.');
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
              Platform Governance
            </span>
          </div>
        </Link>
        <h2 className="text-2xl font-extrabold text-white">
          Admin Credential Recovery
        </h2>
        <p className="mt-1 text-xs text-gray-400">
          Superuser token verification protocol
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-[#1C2536] py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-gray-800">
          
          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-red-900/40 border border-red-700/60 text-red-300 text-xs">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs">
              <div className="font-bold mb-1">✓ {success}</div>
              {resetToken && (
                <div className="mt-3 p-3 bg-black/40 rounded border border-emerald-800">
                  <div className="text-[10px] uppercase text-gray-400 mb-1">Authorization Reset Token:</div>
                  <code className="text-xs font-mono font-bold text-emerald-400 break-all">{resetToken}</code>
                  <div className="mt-3">
                    <Link
                      href={`/admin/reset-password?token=${encodeURIComponent(resetToken)}`}
                      className="block text-center py-2 px-3 rounded-lg bg-[#159B65] text-white font-bold text-xs hover:bg-[#086B49] transition-colors"
                    >
                      Proceed to Reset Admin Password →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          {!success && (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                  Authorized Admin Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-[#111927] border border-gray-700 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#159B65]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl shadow-lg text-sm font-bold text-white bg-[#159B65] hover:bg-[#086B49] transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Generating Superuser Token...' : 'Generate Reset Token'}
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
