'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '../../../services/api';

export default function ShopkeeperPendingPage() {
  const router = useRouter();
  const [shopDetails, setShopDetails] = useState<any>({
    shop_id: 'shop_2',
    shop_name: 'Balaji Kirana & General Store',
    owner_name: 'Ramesh Balaji',
    email: 'ramesh@balaji.in',
    phone: '9440156789',
    status: 'pending',
    submitted_at: new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  });
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kc_pending_shop');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setShopDetails(parsed);
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const handleCheckStatus = async () => {
    setChecking(true);
    setStatusMessage(null);
    try {
      const shop = await api.getShop(shopDetails.shop_id || 'shop_2');
      if (shop && shop.approved) {
        setStatusMessage('Congratulations! Your Kirana Store has been approved by the administrators!');
        setTimeout(() => {
          router.push('/shopkeeper/login');
        }, 1500);
      } else {
        setStatusMessage('Status: Under Review. Platform admin verification in progress (Est. 2-4 hours).');
      }
    } catch {
      setStatusMessage('Verification currently in progress. Please check back shortly.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8F6] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center mb-6">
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
              Merchant Verification Desk
            </span>
          </div>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-2xl border border-emerald-100">
          
          {/* Status Badge */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 border border-amber-300 text-3xl mb-3 animate-pulse">
              ⏳
            </div>
            <h2 className="text-2xl font-extrabold text-[#252B29]">
              Store Application Under Review
            </h2>
            <p className="mt-1 text-sm text-[#4E5B56]">
              Thank you for partnering with Kirana Connect!
            </p>
          </div>

          {/* Registration Details Card */}
          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-gray-200 mb-6">
            <div className="text-xs font-bold uppercase tracking-wider text-[#086B49] mb-3">
              Application Summary
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">Store Name:</span>
                <span className="font-semibold text-gray-900">{shopDetails.shop_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">Owner Name:</span>
                <span className="font-semibold text-gray-900">{shopDetails.owner_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">Email:</span>
                <span className="font-semibold text-gray-900">{shopDetails.email}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/60">
                <span className="text-gray-500">Mobile Phone:</span>
                <span className="font-semibold text-gray-900">{shopDetails.phone}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Approval Status:</span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Pending Admin Approval
                </span>
              </div>
            </div>
          </div>

          {/* Verification Pipeline */}
          <div className="mb-6">
            <div className="text-xs font-bold uppercase tracking-wider text-[#252B29] mb-3">
              Verification Pipeline
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs">
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">✓</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-900">Application Submitted</div>
                  <div className="text-[11px] text-gray-500">Store metadata recorded successfully</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold animate-spin text-[10px]">↻</span>
                <div className="flex-1">
                  <div className="font-semibold text-amber-800">Admin Verification & Compliance</div>
                  <div className="text-[11px] text-gray-500">Physical store & address check in progress</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs opacity-60">
                <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold">3</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-700">Catalogue Activation</div>
                  <div className="text-[11px] text-gray-500">Inventory sync & voice search onboarding</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs opacity-60">
                <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-bold">4</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-700">Live on Customer Marketplace</div>
                  <div className="text-[11px] text-gray-500">Accepting orders from neighbourhood buyers</div>
                </div>
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 font-medium text-center">
              {statusMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleCheckStatus}
              disabled={checking}
              className="w-full py-3 px-4 rounded-xl shadow-sm text-sm font-bold text-white bg-[#159B65] hover:bg-[#086B49] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {checking ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Checking Approval Status...
                </>
              ) : (
                '🔄 Check Approval Status Now'
              )}
            </button>

            <Link
              href="/shopkeeper/login"
              className="w-full py-3 px-4 rounded-xl border border-gray-300 text-sm font-bold text-[#252B29] hover:bg-gray-50 transition-colors flex items-center justify-center"
            >
              Back to Merchant Login
            </Link>
          </div>

          {/* Admin demo fast-track */}
          <div className="mt-6 pt-5 border-t border-gray-100 text-center">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
              <span className="font-bold">Admin Demo Helper:</span> You can sign in to the platform{' '}
              <Link href="/admin/login" className="underline font-bold text-[#086B49]">
                Admin Console
              </Link>{' '}
              to approve or reject pending stores immediately.
            </div>
          </div>

        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-[#4E5B56] hover:text-[#159B65] transition-colors"
          >
            ← Back to Customer Shopping Website
          </Link>
        </div>
      </div>
    </div>
  );
}
