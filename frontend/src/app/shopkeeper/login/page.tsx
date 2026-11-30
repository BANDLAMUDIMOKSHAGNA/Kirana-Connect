'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';
import { 
  Store, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  ShieldCheck, 
  Lock, 
  Phone, 
  Mail, 
  AlertCircle,
  Sparkles,
  Zap
} from 'lucide-react';

interface DemoStoreAccount {
  name: string;
  owner: string;
  email: string;
  phone: string;
  password: string;
  status: 'approved' | 'pending';
  shopId: string;
}

const DEMO_STORE_ACCOUNTS: DemoStoreAccount[] = [
  {
    name: 'Sri Lakshmi Super Bazaar',
    owner: 'K. Venkatesh Rao',
    email: 'venkat@srilakshmi.in',
    phone: '9848012345',
    password: 'password123',
    status: 'approved',
    shopId: 'shop_1'
  },
  {
    name: 'Balaji General Stores',
    owner: 'Ramesh Patel',
    email: 'ramesh@balaji.in',
    phone: '9440156789',
    password: 'password123',
    status: 'approved',
    shopId: 'shop_2'
  },
  {
    name: 'Sai Ram Kirana',
    owner: 'M. Satyanarayana',
    email: 'sairam@kirana.in',
    phone: '9988223344',
    password: 'password123',
    status: 'approved',
    shopId: 'shop_3'
  },
  {
    name: 'Anand Organic Kirana',
    owner: 'Anand Kumar',
    email: 'anand@pending.in',
    phone: '9877012345',
    password: 'password123',
    status: 'pending',
    shopId: 'shop_4'
  }
];

export default function ShopkeeperLoginPage() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState('venkat@srilakshmi.in');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const executeLogin = async (identifier: string, pass: string) => {
    setError(null);
    setIsPending(false);
    setLoading(true);

    try {
      const data = await api.shopkeeperLogin(identifier.trim(), pass, rememberMe);
      const activeShopId = data.shop?.id || data.shop_id || 'shop_1';

      if (typeof window !== 'undefined') {
        localStorage.setItem('kc_shopkeeper_token', data.access_token);
        localStorage.setItem('kc_shopkeeper_shop_id', activeShopId);
        localStorage.setItem('kc_shopkeeper_user', JSON.stringify(data.user));
        if (data.shop) {
          localStorage.setItem('kc_shopkeeper_shop_data', JSON.stringify(data.shop));
        }
      }

      setSuccessMsg(`Welcome, ${data.user?.name || 'Merchant'}! Opening your dashboard...`);
      setTimeout(() => {
        router.push('/shopkeeper');
      }, 500);
    } catch (err: any) {
      console.error('Shopkeeper login error:', err);
      const msg = err?.message || '';
      if (err?.status === 403 && (msg.toLowerCase().includes('pending') || msg.toLowerCase().includes('under review'))) {
        setIsPending(true);
        setError('Your Kirana store registration is currently PENDING approval by platform administrators. You will receive dashboard access once reviewed.');
      } else if (msg.toLowerCase().includes('customer') || msg.toLowerCase().includes('access denied')) {
        setIsPending(false);
        setError('This account is registered as a Customer. Please use Customer Login at /login to sign in.');
      } else {
        setIsPending(false);
        setError(msg || 'Invalid merchant credentials. Please verify your registered email or phone and password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeLogin(emailOrPhone, password);
  };

  const handleFillDemo = (acc: DemoStoreAccount) => {
    setEmailOrPhone(acc.email);
    setPassword(acc.password);
    setError(null);
    setIsPending(false);
  };

  const handleInstantLogin = async (acc: DemoStoreAccount) => {
    setEmailOrPhone(acc.email);
    setPassword(acc.password);
    await executeLogin(acc.email, acc.password);
  };

  return (
    <div className="min-h-screen bg-[#F4F8F6] flex flex-col justify-center py-10 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-3 hover:opacity-95 transition-opacity">
          <div className="w-11 h-11 relative rounded-xl overflow-hidden border border-[#159B65]/20 shadow-sm bg-white p-1">
            <Image
              src="/images/kirana-logo-clean.png"
              alt="Kirana Connect Logo"
              fill
              className="object-contain"
            />
          </div>
          <div className="text-left">
            <div className="text-2xl font-black tracking-tight text-[#0F2C59] flex items-center">
              Kirana<span className="text-[#FF7A00]">Connect</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#159B65] bg-[#159B65]/10 px-2 py-0.5 rounded-full">
              Merchant &amp; Store Partner Portal
            </span>
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-[#252B29]">
          Storekeeper Sign In
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#4E5B56]">
          Manage your digital store catalogue, accept live neighbourhood orders &amp; track Khata ledger
        </p>
      </div>

      {/* Main Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-emerald-100/80">
          
          {/* Quick Demo Store Accounts Panel */}
          <div className="mb-6 p-4 bg-[#EAF7F0] border border-[#159B65]/20 rounded-2xl">
            <div className="flex items-center justify-between mb-2.5">
              <div className="text-xs font-black text-[#086B49] uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#159B65] animate-ping" />
                <span>Verified Store Accounts (1-Click Login)</span>
              </div>
              <span className="text-[10px] text-[#086B49]/80 font-mono font-bold">Password: password123</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {DEMO_STORE_ACCOUNTS.map((acc) => {
                const isApproved = acc.status === 'approved';
                return (
                  <div
                    key={acc.shopId}
                    className="p-2.5 rounded-xl bg-white border border-[#159B65]/20 shadow-2xs hover:border-[#159B65] transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[12px] text-stone-900 truncate">
                          {acc.name}
                        </span>
                        {isApproved ? (
                          <span className="bg-emerald-100 text-[#086B49] text-[9px] font-black px-1.5 py-0.2 rounded-full">
                            ✓ Approved
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-900 text-[9px] font-black px-1.5 py-0.2 rounded-full">
                            ⏳ Pending
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-600 font-mono mt-0.5">
                        📞 {acc.phone} • {acc.email}
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-stone-100 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleFillDemo(acc)}
                        className="flex-1 py-1 px-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold transition cursor-pointer text-center"
                      >
                        Autofill
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInstantLogin(acc)}
                        className={`flex-1 py-1 px-2 rounded-lg text-white text-[10px] font-black transition cursor-pointer flex items-center justify-center gap-1 ${
                          isApproved
                            ? 'bg-[#159B65] hover:bg-[#086B49]'
                            : 'bg-amber-600 hover:bg-amber-700'
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                        <span>Instant Login</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Success Alert */}
          {successMsg && (
            <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center gap-2.5 text-xs text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-[#159B65] shrink-0" />
              <span className="font-extrabold">{successMsg}</span>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className={`mb-6 p-4 rounded-2xl text-xs ${
              isPending 
                ? 'bg-amber-50 border border-amber-200 text-amber-950' 
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <div className="flex items-start gap-2.5">
                <span className="text-lg leading-none">{isPending ? '⏳' : '⚠️'}</span>
                <div>
                  <div className="font-extrabold text-sm">{isPending ? 'Verification Status: Pending' : 'Store Login Failed'}</div>
                  <div className="mt-1 leading-relaxed">{error}</div>
                  {isPending && (
                    <div className="mt-2.5">
                      <Link 
                        href="/shopkeeper/pending"
                        className="inline-flex items-center text-xs font-black text-amber-800 underline hover:text-amber-950"
                      >
                        View Store Verification Status Page →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="emailOrPhone" className="block text-xs font-bold text-[#252B29] mb-1">
                Registered Store Email or Mobile Number
              </label>
              <div className="relative">
                <Store className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  id="emailOrPhone"
                  name="emailOrPhone"
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="e.g. venkat@srilakshmi.in or 9848012345"
                  className="appearance-none block w-full pl-10 pr-4 py-2.5 border border-stone-200 rounded-xl placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#159B65] text-xs font-medium text-stone-900 bg-stone-50/60 focus:bg-white transition shadow-2xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="password" className="block text-xs font-bold text-[#252B29]">
                  Storekeeper Password
                </label>
                <Link
                  href="/shopkeeper/forgot-password"
                  className="text-xs font-bold text-[#159B65] hover:text-[#086B49] transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="appearance-none block w-full pl-10 pr-12 py-2.5 border border-stone-200 rounded-xl placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#159B65] text-xs font-medium text-stone-900 bg-stone-50/60 focus:bg-white transition shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-bold text-stone-500 hover:text-[#159B65] cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-[#159B65] focus:ring-[#159B65] border-gray-300 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-xs font-medium text-[#4E5B56] cursor-pointer">
                  Remember merchant session
                </label>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-xs font-black text-white bg-[#159B65] hover:bg-[#086B49] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#159B65] transition-all disabled:opacity-50 cursor-pointer active:scale-98"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing into Merchant Dashboard...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <Store className="w-4 h-4" />
                    <span>Login to Shopkeeper Dashboard</span>
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Registration Link */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <p className="text-xs text-[#4E5B56]">
              New Kirana store owner?{' '}
              <Link
                href="/shopkeeper/register"
                className="font-extrabold text-[#FF7A00] hover:text-[#E68A00] transition-colors inline-flex items-center gap-1"
              >
                <span>Register Your Kirana Store</span>
                <span>→</span>
              </Link>
            </p>
          </div>

        </div>

        {/* Back to Customer website */}
        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#4E5B56] hover:text-[#159B65] transition-colors inline-flex items-center gap-1"
          >
            ← Back to Customer Shopping Website
          </Link>
        </div>
      </div>
    </div>
  );
}