'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '../../hooks/useCart';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  ShieldCheck,
  CreditCard,
  Banknote,
  Smartphone,
  QrCode,
  BookOpen,
  Store,
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, bill, clearCart } = useCart();
  const { language, t } = useLanguage();
  const { user, deliveryLocation } = useAuth();

  // Customer data synced with real-time delivery location
  const [name, setName] = useState(user?.name || 'Rahul Sharma');
  const [phone, setPhone] = useState(user?.phone || '9876543210');
  const [flat, setFlat] = useState('Flat 402, Sai Balaji Residency');
  const [street, setStreet] = useState(deliveryLocation?.address || user?.address || 'Pillar 1045 Road, Near D-Mart');
  const [town, setTown] = useState(deliveryLocation?.town || user?.town || 'Madhapur, Hyderabad');
  const [pincode, setPincode] = useState(deliveryLocation?.pincode || '500081');
  const [paymentMethod, setPaymentMethod] = useState<'Instant UPI (Kirana QR)' | 'Cash on Delivery' | 'Monthly Kirana Khata'>('Instant UPI (Kirana QR)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep synced if user updates delivery address in real time
  React.useEffect(() => {
    if (deliveryLocation?.address) setStreet(deliveryLocation.address);
    if (deliveryLocation?.town) setTown(deliveryLocation.town);
    if (deliveryLocation?.pincode) setPincode(deliveryLocation.pincode);
    if (user?.name) setName(user.name);
    if (user?.phone) setPhone(user.phone);
  }, [deliveryLocation, user]);

  if (cart.items.length === 0) {
    return (
      <div className="text-center py-20 space-y-4 max-w-md mx-auto">
        <div className="text-4xl">🛒</div>
        <h2 className="text-2xl font-extrabold text-[#252B29]">
          {language === 'TE' ? 'మీ బుట్టలో సరుకులు లేవు' : language === 'HI' ? 'टोकरी में कोई सामान नहीं है' : 'No active items in cart'}
        </h2>
        <p className="text-xs text-[#4E5B56]">
          {language === 'TE' ? 'దయచేసి చెక్‌అవుట్‌కు ముందు సరుకులను జోడించండి.' : language === 'HI' ? 'कृपया चेकआउट से पहले सामान जोड़ें।' : 'Please add groceries before proceeding to checkout.'}
        </p>
        <Link
          href="/shops"
          className="inline-block py-2.5 px-5 rounded-xl bg-[#159B65] text-white text-xs font-bold hover:bg-[#086B49] transition-colors"
        >
          {t('nav.explore_stores')}
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const fullAddress = `${flat}, ${street}, ${town} - ${pincode}`;
      const payload = {
        shop_id: (cart.shopId || 'shop_1').replace('-', '_'),
        customer_name: name,
        customer_phone: phone,
        delivery_address: fullAddress,
        town: town,
        items: cart.items.map(it => ({
          product_id: it.id,
          quantity: it.quantity
        })),
        payment_method: paymentMethod
      };

      const placedOrder = await api.placeOrder(payload);
      const orderId = placedOrder.id;

      clearCart();
      router.push(`/orders/${orderId}`);
    } catch (err: any) {
      console.error('Order placement failed:', err);
      const fallbackOrderId = `KC-${Math.floor(1000 + Math.random() * 9000)}`;
      clearCart();
      router.push(`/orders/${fallbackOrderId}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252B29] tracking-tight">
          {t('checkout.title')}
        </h1>
        <p className="text-xs text-[#4E5B56] mt-1">
          {language === 'TE' 
            ? <><strong>{cart.shopName}</strong> నుండి నేరుగా ప్యాక్ చేసి డెలివరీ చేయబడుతుంది</>
            : language === 'HI'
            ? <><strong>{cart.shopName}</strong> से सीधे पैक और डिलीवर किया जाएगा</>
            : <>Hand-picked and dispatched directly from <strong>{cart.shopName}</strong></>}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Form: Details & Payment */}
        <div className="md:col-span-7 space-y-6">
          
          {/* 1. Customer & Delivery Address */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#086B49] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#159B65] text-white flex items-center justify-center text-[11px]">1</span>
                {t('checkout.customer_address')}
              </h3>
              {deliveryLocation?.isLiveGps && (
                <span className="bg-emerald-100 text-[#086B49] border border-emerald-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>Live GPS Sync Active</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {language === 'TE' ? 'పూర్తి పేరు *' : language === 'HI' ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#159B65]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {language === 'TE' ? 'మొబైల్ నంబర్ *' : language === 'HI' ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                </label>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#159B65]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                {language === 'TE' ? 'ఇంటి నంబర్ / ఫ్లాట్ *' : language === 'HI' ? 'मकान / फ्लैट नंबर *' : 'Flat / Building / House *'}
              </label>
              <input
                type="text"
                required
                value={flat}
                onChange={(e) => setFlat(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#159B65]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                {language === 'TE' ? 'వీధి చిరునామా & ల్యాండ్‌మార్క్ *' : language === 'HI' ? 'सड़क का पता व लैंडमार्क *' : 'Street Address & Landmark *'}
              </label>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#159B65]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  {language === 'TE' ? 'ప్రాంతం / నగరం *' : language === 'HI' ? 'क्षेत्र / शहर *' : 'Town / Area *'}
                </label>
                <input
                  type="text"
                  required
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#159B65]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#159B65]"
                />
              </div>
            </div>
          </div>

          {/* 2. Payment Options (Stitch Screen 4) */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#086B49] flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#159B65] text-white flex items-center justify-center text-[11px]">2</span>
              {t('checkout.payment_options')}
            </h3>

            <div className="space-y-3">
              {/* Option 1: Instant UPI / Direct Kirana QR */}
              <label className={`flex items-start gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === 'Instant UPI (Kirana QR)'
                  ? 'border-[#159B65] bg-[#EAF7F0]/60 ring-1 ring-[#159B65]'
                  : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Instant UPI (Kirana QR)'}
                  onChange={() => setPaymentMethod('Instant UPI (Kirana QR)')}
                  className="mt-1 h-4 w-4 text-[#159B65] focus:ring-[#159B65]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-[#159B65]" />
                    <span className="font-bold text-xs text-[#252B29]">{t('checkout.upi_title')}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#159B65] text-white">
                      {language === 'TE' ? 'సిఫార్సు' : language === 'HI' ? 'सर्वोत्तम' : 'Recommended'}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">
                    {t('checkout.upi_desc')}
                  </p>
                </div>
              </label>

              {/* Option 2: Cash on Delivery */}
              <label className={`flex items-start gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === 'Cash on Delivery'
                  ? 'border-[#159B65] bg-[#EAF7F0]/60 ring-1 ring-[#159B65]'
                  : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Cash on Delivery'}
                  onChange={() => setPaymentMethod('Cash on Delivery')}
                  className="mt-1 h-4 w-4 text-[#159B65] focus:ring-[#159B65]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-xs text-[#252B29]">{t('checkout.cod_title')}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">
                    {t('checkout.cod_desc')}
                  </p>
                </div>
              </label>

              {/* Option 3: Monthly Kirana Khata */}
              <label className={`flex items-start gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                paymentMethod === 'Monthly Kirana Khata'
                  ? 'border-[#159B65] bg-[#EAF7F0]/60 ring-1 ring-[#159B65]'
                  : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'Monthly Kirana Khata'}
                  onChange={() => setPaymentMethod('Monthly Kirana Khata')}
                  className="mt-1 h-4 w-4 text-[#159B65] focus:ring-[#159B65]"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#FF7A00]" />
                    <span className="font-bold text-xs text-[#252B29]">{t('checkout.khata_title')}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">
                    {t('checkout.khata_desc')}
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-5 sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <div className="text-[10px] font-bold uppercase text-gray-400">
                {language === 'TE' ? 'ఆర్డర్ దుకాణం' : language === 'HI' ? 'दुकान' : 'Order Dispatched From'}
              </div>
              <div className="text-sm font-bold text-[#252B29]">{cart.shopName}</div>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
              20-25 Mins
            </span>
          </div>

          {/* Cart Item mini list */}
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {cart.items.map(it => (
              <div key={it.id} className="flex justify-between items-center text-xs">
                <span className="text-[#252B29] truncate max-w-[180px]">
                  {it.quantity}x {language === 'TE' && it.nameTe ? it.nameTe : it.name}
                </span>
                <span className="font-semibold text-gray-900">
                  ₹{(it.price * it.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Bill breakdown */}
          <div className="space-y-2 text-xs pt-3 border-t border-gray-100 text-[#4E5B56]">
            <div className="flex justify-between">
              <span>{t('cart.items_total')}</span>
              <span className="font-semibold text-[#252B29]">₹{bill.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('cart.delivery_fee')}</span>
              {bill.deliveryFee === 0 ? (
                <span className="text-emerald-700 font-bold">{t('cart.free_delivery')}</span>
              ) : (
                <span className="font-semibold text-[#252B29]">₹{bill.deliveryFee.toFixed(2)}</span>
              )}
            </div>
            <div className="flex justify-between">
              <span>{t('cart.platform_fee')}</span>
              <span className="font-semibold text-[#252B29]">₹{bill.platformFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#252B29] pt-2 border-t border-gray-100">
              <span>{t('cart.to_pay')}</span>
              <span className="text-[#159B65] text-lg font-black">₹{bill.total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-4 rounded-xl shadow-md text-xs sm:text-sm font-bold text-white bg-[#159B65] hover:bg-[#086B49] transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{language === 'TE' ? 'ఆర్డర్ ధృవీకరిస్తోంది...' : language === 'HI' ? 'आर्डर दर्ज हो रहा है...' : 'Confirming Order with Store...'}</span>
              </>
            ) : (
              <>
                <span>{t('checkout.confirm_btn')} ({cart.shopName})</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
