'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '../../hooks/useCart';
import { useLanguage } from '../../context/LanguageContext';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Store,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronLeft
} from 'lucide-react';

// Authentic high-resolution grocery fallback images by product category
const getProductImageFallback = (name: string): string => {
  const n = (name || '').toLowerCase();
  if (n.includes('rice') || n.includes('బియ్యం') || n.includes('चावल') || n.includes('basmati') || n.includes('masoori')) {
    return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('oil') || n.includes('నూనె') || n.includes('तेल') || n.includes('sunflower') || n.includes('groundnut') || n.includes('dhara') || n.includes('fortune') || n.includes('freedom') || n.includes('cooking')) {
    return 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('ghee') || n.includes('నెయ్యి') || n.includes('घी') || n.includes('butter')) {
    return 'https://images.unsplash.com/photo-1631451095765-2c91616fc9e6?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('milk') || n.includes('పాలు') || n.includes('दूध') || n.includes('curd') || n.includes('dairy') || n.includes('paneer') || n.includes('cheese')) {
    return 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('atta') || n.includes('flour') || n.includes('పిండి') || n.includes('आटा') || n.includes('wheat') || n.includes('maida') || n.includes('besan') || n.includes('sooji') || n.includes('aashirvaad')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('dal') || n.includes('pulse') || n.includes('పప్పు') || n.includes('दाल') || n.includes('toor') || n.includes('moong') || n.includes('urad') || n.includes('chana') || n.includes('masoor')) {
    return 'https://images.unsplash.com/photo-1585994192701-f1a505c817ea?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('sugar') || n.includes('salt') || n.includes('పంచదార') || n.includes('ఉప్పు') || n.includes('चीनी') || n.includes('नमक') || n.includes('tata salt') || n.includes('spice') || n.includes('masala')) {
    return 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('biscuit') || n.includes('cookie') || n.includes('బిస్కెట్') || n.includes('बिस्कुट') || n.includes('snack') || n.includes('namkeen') || n.includes('parle') || n.includes('marie')) {
    return 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('tea') || n.includes('coffee') || n.includes('టీ') || n.includes('కాఫీ') || n.includes('चाय') || n.includes('कॉफ़ी') || n.includes('beverage') || n.includes('taj mahal') || n.includes('red label')) {
    return 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('bread') || n.includes('బ్రెడ్') || n.includes('ब्रेड') || n.includes('bun') || n.includes('bakery')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80';
  }
  if (n.includes('vegetable') || n.includes('onion') || n.includes('potato') || n.includes('tomato') || n.includes('కూరగాయలు') || n.includes('सब्जी')) {
    return 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format&fit=crop&q=80';
  }
  return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80';
};

const resolveProductImage = (image?: string, name?: string): string => {
  if (image && (image.startsWith('http://') || image.startsWith('https://'))) {
    return image;
  }
  return getProductImageFallback(name || '');
};

export default function CartPage() {
  const { cart, bill, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const { language, t, getProductName } = useLanguage();
  
  // Stitch Screen 4 packaging checkboxes
  const [instructions, setInstructions] = useState({
    noBell: true,
    leaveAtDoor: false,
    callUponArrival: true,
    ecoBag: true
  });

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 space-y-4">
        <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-3xl shadow-xs">
          🛒
        </div>
        <h2 className="text-2xl font-extrabold text-[#252B29]">
          {language === 'TE' ? 'మీ బుట్ట ఖాళీగా ఉంది' : language === 'HI' ? 'आपकी टोकरी खाली है' : 'Your Basket is Empty'}
        </h2>
        <p className="text-xs sm:text-sm text-[#4E5B56] max-w-sm mx-auto">
          {language === 'TE'
            ? 'మీరు ఇంకా ఎటువంటి సరుకులను జోడించలేదు. మీ పరిసర కిరాణా దుకాణానికి మద్దతు ఇవ్వండి!'
            : language === 'HI'
            ? 'आपने अभी तक कोई सामान नहीं जोड़ा है। अपनी स्थानीय किराना दुकान से खरीदारी करें!'
            : "You haven't added any groceries yet. Support your local neighbourhood Kirana store today!"}
        </p>
        <div className="flex justify-center gap-3 pt-3">
          <Link
            href="/shops"
            className="bg-[#159B65] hover:bg-[#086B49] text-white font-bold text-xs py-3 px-6 rounded-xl transition shadow-sm"
          >
            {t('nav.explore_stores')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header & Single-Store Guarantee Banner (Stitch Screen 4) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Link href="/shops" className="text-xs font-semibold text-[#159B65] hover:underline flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" />
            <span>{language === 'TE' ? 'షాపింగ్ కొనసాగించండి' : language === 'HI' ? 'खरीदारी जारी रखें' : 'Continue Shopping'}</span>
          </Link>
          <button
            onClick={clearCart}
            className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
          >
            {language === 'TE' ? 'బుట్టను ఖాళీ చేయండి' : language === 'HI' ? 'टोकरी खाली करें' : 'Clear Entire Basket'}
          </button>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252B29]">
          {t('cart.review_basket')}
        </h1>

        {/* Single-Kirana Delivery Guarantee Banner */}
        <div className="bg-[#EAF7F0] border border-[#159B65]/30 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#159B65] text-white flex items-center justify-center shrink-0 mt-0.5">
            <Store className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold text-[#086B49] uppercase tracking-wider">
              {t('cart.single_store_guarantee')}
            </div>
            <p className="text-xs text-[#252B29] mt-0.5 leading-relaxed">
              {t('cart.single_store_desc')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xs overflow-hidden">
            <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center text-xs font-bold text-gray-500 uppercase tracking-wider">
              <span>{itemCount} {t('nav.basket')} • {cart.shopName}</span>
              <span>{language === 'TE' ? 'సబ్‌టోటల్' : language === 'HI' ? 'उप-योग' : 'Subtotal'}</span>
            </div>

            <div className="divide-y divide-gray-100">
              {cart.items.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-slate-200 shrink-0 relative shadow-2xs">
                      <img
                        src={resolveProductImage(item.image, item.name)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          const fallback = getProductImageFallback(item.name);
                          if ((e.currentTarget as HTMLImageElement).src !== fallback) {
                            (e.currentTarget as HTMLImageElement).src = fallback;
                          }
                        }}
                      />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#252B29]">
                        {language === 'TE' && item.nameTe ? item.nameTe : item.name}
                      </h3>
                      <div className="text-[11px] text-gray-500">
                        ₹{item.price} / {item.unit}
                      </div>

                      {/* Stepper Quantity Control */}
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border border-[#159B65]/30 rounded-lg overflow-hidden bg-[#F4F8F6]">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="px-2.5 py-1 hover:bg-[#159B65] hover:text-white transition text-gray-700 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs font-bold text-[#086B49] font-mono">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="px-2.5 py-1 hover:bg-[#159B65] hover:text-white transition text-gray-700 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-extrabold text-sm text-[#159B65]">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Packaging Preferences (Stitch Screen 4) */}
          <div className="bg-white rounded-3xl border border-gray-200/90 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              {t('cart.packaging_notes')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-start gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-[#159B65] cursor-pointer">
                <input
                  type="checkbox"
                  checked={instructions.noBell}
                  onChange={(e) => setInstructions({ ...instructions, noBell: e.target.checked })}
                  className="mt-0.5 h-4 w-4 text-[#159B65] rounded"
                />
                <span className="text-[#252B29]">{t('cart.no_bell')}</span>
              </label>

              <label className="flex items-start gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-[#159B65] cursor-pointer">
                <input
                  type="checkbox"
                  checked={instructions.leaveAtDoor}
                  onChange={(e) => setInstructions({ ...instructions, leaveAtDoor: e.target.checked })}
                  className="mt-0.5 h-4 w-4 text-[#159B65] rounded"
                />
                <span className="text-[#252B29]">{t('cart.leave_door')}</span>
              </label>

              <label className="flex items-start gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-[#159B65] cursor-pointer">
                <input
                  type="checkbox"
                  checked={instructions.callUponArrival}
                  onChange={(e) => setInstructions({ ...instructions, callUponArrival: e.target.checked })}
                  className="mt-0.5 h-4 w-4 text-[#159B65] rounded"
                />
                <span className="text-[#252B29]">{t('cart.call_arrival')}</span>
              </label>

              <label className="flex items-start gap-2 p-2.5 rounded-xl border border-gray-200 hover:border-[#159B65] cursor-pointer">
                <input
                  type="checkbox"
                  checked={instructions.ecoBag}
                  onChange={(e) => setInstructions({ ...instructions, ecoBag: e.target.checked })}
                  className="mt-0.5 h-4 w-4 text-[#159B65] rounded"
                />
                <span className="text-[#252B29]">{t('cart.eco_bag')}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Bill Summary Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xs space-y-5 sticky top-24">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#252B29]">
            {t('cart.bill_summary')}
          </h2>

          <div className="space-y-2.5 text-xs text-[#4E5B56]">
            <div className="flex justify-between">
              <span>{t('cart.items_total')} ({itemCount} {t('nav.basket')})</span>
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

            {bill.discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>{language === 'TE' ? 'డిస్కౌంట్' : language === 'HI' ? 'छूट' : 'Discount'}</span>
                <span>-₹{bill.discount.toFixed(2)}</span>
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline">
              <span className="text-sm font-extrabold text-[#252B29]">{t('cart.to_pay')}</span>
              <span className="text-xl font-black text-[#159B65]">₹{bill.total.toFixed(2)}</span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="w-full py-3.5 px-4 rounded-xl bg-[#159B65] hover:bg-[#086B49] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <span>{t('cart.proceed_btn')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="pt-2 text-center text-[11px] text-gray-400">
            🔒 {language === 'TE' ? 'నేరుగా కిరాణా చెల్లింపు • 100% నమ్మకం' : language === 'HI' ? 'सीधा किराना भुगतान • 100% सुरक्षा' : 'Direct Kirana settlement • 100% money-back guarantee'}
          </div>
        </div>
      </div>
    </div>
  );
}
