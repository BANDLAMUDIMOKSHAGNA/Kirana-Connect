'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../hooks/useCart';
import { useLanguage, Language } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { CustomerAuthModal } from './CustomerAuthModal';
import { DeliveryAddressModal } from './DeliveryAddressModal';
import {
  Search,
  Mic,
  ShoppingBag,
  Store,
  ShieldCheck,
  ChevronDown,
  Globe,
  MapPin,
  Package,
  Layers,
  LogIn,
  Users,
  UserCheck
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { itemCount, cart } = useCart();
  const { language, setLanguage, t } = useLanguage();
  const { user, deliveryLocation } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Modal for Switching customer / login / register
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'switch' | 'login' | 'register'>('switch');

  // Modal for Real-Time Delivery Address
  const [showAddressModal, setShowAddressModal] = useState(false);

  const displayLocation = deliveryLocation?.town || user?.town || 'Madhapur, Hyd 500081';
  const userName = user?.name || 'Rahul Sharma';
  const userInitial = userName.charAt(0).toUpperCase();

  // Calculate cart total amount
  const cartTotal = cart?.items?.reduce((sum, item: any) => sum + (item.price || item.product?.price || 0) * item.quantity, 0) || 0;

  // Hide main customer navbar on dedicated shopkeeper or admin dashboard screens to keep them completely isolated
  const isDedicatedPortal = 
    pathname.startsWith('/shopkeeper') ||
    pathname.startsWith('/admin');

  if (isDedicatedPortal) {
    return (
      <header className="bg-white border-b border-stone-200 py-3 px-6 shadow-xs flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/images/kirana-logo-clean.png"
            alt="Kirana Connect"
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </Link>
        <div className="flex items-center gap-4 text-xs font-semibold text-stone-600">
          <Link href="/" className="hover:text-emerald-700">← Back to Customer Store</Link>
        </div>
      </header>
    );
  }

  const openSwitchModal = () => {
    setAuthModalTab('switch');
    setShowAuthModal(true);
  };

  const openLoginModal = () => {
    setAuthModalTab('login');
    setShowAuthModal(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200/90 shadow-xs">
        
        {/* Top Banner & Portal Navigation Bar (Google Stitch Theme) */}
        <div className="bg-[#086B49] text-white text-[11px] font-medium py-1.5 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="bg-[#E68A00] text-stone-950 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                {t('nav.delivery_speed')}
              </span>
              <span className="hidden sm:inline text-emerald-100">
                {t('nav.counter_packing')}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Language Switcher */}
              <div className="flex items-center gap-1 bg-black/25 hover:bg-black/40 px-2.5 py-0.5 rounded-full transition cursor-pointer border border-white/20">
                <Globe className="w-3.5 h-3.5 text-amber-300" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-transparent text-white font-extrabold text-[11px] cursor-pointer focus:outline-none"
                >
                  <option value="EN" className="text-stone-900">English (EN)</option>
                  <option value="TE" className="text-stone-900">తెలుగు (Telugu)</option>
                  <option value="HI" className="text-stone-900">हिन्दी (Hindi)</option>
                </select>
              </div>

              {/* Role Gateway Links */}
              <div className="flex items-center gap-3">
                {/* Switch User quick button in top bar */}
                <button
                  onClick={openSwitchModal}
                  className="text-emerald-100 hover:text-white flex items-center gap-1 font-semibold transition cursor-pointer"
                  title="Switch between customer profiles"
                >
                  <Users className="w-3 h-3 text-amber-300" />
                  <span className="hidden md:inline">Switch User</span>
                </button>

                <span className="text-emerald-400/40">|</span>

                <Link
                  href="/shopkeeper/login"
                  className="text-emerald-100 hover:text-white flex items-center gap-1 font-semibold transition"
                >
                  <Store className="w-3 h-3 text-amber-400" />
                  <span>{t('nav.store_login')}</span>
                </Link>
                <span className="text-emerald-400/40">|</span>
                <Link
                  href="/admin/login"
                  className="text-emerald-100 hover:text-white flex items-center gap-1 font-semibold transition"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-300" />
                  <span>{t('nav.admin')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Main Bar: Logo, Hyperlocal Location Pocket, Voice Search & Cart */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 sm:gap-6">
          
          {/* Brand Logo with Official Uploaded Image */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/images/kirana-logo-clean.png"
              alt="Kirana Connect Logo"
              className="h-11 sm:h-13 w-auto object-contain"
            />
          </Link>

          {/* Hyperlocal Real-Time Delivery Pocket Selector */}
          <div 
            onClick={() => setShowAddressModal(true)}
            className="hidden md:flex items-center gap-2 bg-[#F4F8F6] hover:bg-[#eaf3ef] border border-emerald-200/70 px-3 py-1.5 rounded-2xl transition cursor-pointer shrink-0 group shadow-2xs"
            title="Click to view or change real-time delivery address"
          >
            <div className="relative w-7 h-7 rounded-full bg-[#159B65]/15 flex items-center justify-center text-[#159B65]">
              <MapPin className="w-4 h-4" />
              {deliveryLocation?.isLiveGps && (
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
                </span>
              )}
            </div>
            <div className="text-left text-xs">
              <div className="flex items-center gap-1 leading-none mb-0.5">
                <span className="text-[10px] text-stone-500 font-bold uppercase">{t('nav.delivering_to')}</span>
                {deliveryLocation?.isLiveGps && (
                  <span className="bg-emerald-600 text-white text-[8px] font-black px-1 py-0.2 rounded-full uppercase">
                    Live GPS
                  </span>
                )}
              </div>
              <span className="font-extrabold text-[#252B29] leading-tight block truncate max-w-[155px]">
                {displayLocation}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-stone-400 ml-1 group-hover:text-stone-700 transition" />
          </div>

          {/* Voice Search Bar (Stitch Reference) */}
          <div className="flex-1 max-w-xl hidden sm:block relative">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.search_placeholder')}
                className="w-full pl-10 pr-24 py-2 rounded-full bg-[#F4F8F6] border border-stone-200 focus:bg-white focus:border-[#159B65] focus:ring-2 focus:ring-[#159B65]/20 text-xs text-[#252B29] placeholder-stone-400 focus:outline-none transition shadow-xs"
              />
              {/* Embedded Microphone Trigger */}
              <Link
                href="/voice"
                className="absolute right-1.5 bg-[#159B65] hover:bg-[#086B49] text-white px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 transition shadow-xs"
              >
                <Mic className="w-3 h-3 text-amber-300 animate-pulse" />
                <span>{t('nav.voice_cta')}</span>
              </Link>
            </div>
          </div>

          {/* Right Actions: Cart, Profile & Switch User */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Cart Button */}
            <Link
              href="/cart"
              className="flex items-center gap-2 bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-extrabold px-3.5 py-2 rounded-full shadow-sm transition active:scale-95 shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-white" />
              <span className="hidden sm:inline">
                {itemCount} {t('nav.basket')}
              </span>
              <span className="bg-white/20 px-1.5 py-0.5 rounded-full text-[11px] font-bold">
                ₹{cartTotal}
              </span>
            </Link>

            {/* Customer Profile Pill & Quick Switch Control */}
            <div className="flex items-center bg-stone-100 hover:bg-stone-200/90 rounded-full p-0.5 border border-stone-200/60 shadow-2xs">
              <Link
                href="/profile"
                className="flex items-center gap-1.5 text-stone-800 text-xs font-bold pl-1.5 pr-2 py-1 transition shrink-0"
                title="View Customer Profile"
              >
                <div className="w-6 h-6 rounded-full bg-[#159B65] text-white text-[11px] font-black flex items-center justify-center shadow-2xs">
                  {userInitial}
                </div>
                <span className="hidden md:inline max-w-[95px] truncate">{userName}</span>
              </Link>

              <button
                onClick={openSwitchModal}
                className="p-1 hover:bg-[#159B65] hover:text-white text-stone-500 rounded-full transition cursor-pointer"
                title="Switch Customer User"
              >
                <Users className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* Secondary Navigation Row (Stitch Reference: Explore Stores, Daily Essentials, Orders, Partner) */}
        <div className="bg-[#F4F8F6] border-t border-stone-200/60 px-4 sm:px-6 py-1.5 text-xs text-stone-700">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <nav className="flex items-center gap-4 sm:gap-6 font-bold overflow-x-auto py-0.5">
              <Link
                href="/"
                className={`hover:text-[#159B65] whitespace-nowrap transition ${
                  pathname === '/' ? 'text-[#159B65] font-extrabold border-b-2 border-[#159B65]' : ''
                }`}
              >
                {language === 'TE' ? 'హోమ్' : language === 'HI' ? 'होम' : 'Home'}
              </Link>
              <Link
                href="/shops"
                className={`hover:text-[#159B65] whitespace-nowrap transition flex items-center gap-1 ${
                  pathname.startsWith('/shops') ? 'text-[#159B65] font-extrabold border-b-2 border-[#159B65]' : ''
                }`}
              >
                <Store className="w-3.5 h-3.5 text-[#159B65]" />
                <span>{language === 'TE' ? 'కిరాణా దుకాణాలు' : language === 'HI' ? 'किराना दुकानें' : 'Explore Stores (18)'}</span>
              </Link>
              <Link
                href="/categories"
                className={`hover:text-[#159B65] whitespace-nowrap transition flex items-center gap-1 ${
                  pathname.startsWith('/categories') ? 'text-[#159B65] font-extrabold border-b-2 border-[#159B65]' : ''
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#FF7A00]" />
                <span>{language === 'TE' ? 'రోజువారీ నిత్యావసరాలు' : language === 'HI' ? 'दैनिक आवश्यकताएं' : 'Daily Essentials'}</span>
              </Link>
              <Link
                href="/orders"
                className={`hover:text-[#159B65] whitespace-nowrap transition flex items-center gap-1 ${
                  pathname.startsWith('/orders') ? 'text-[#159B65] font-extrabold border-b-2 border-[#159B65]' : ''
                }`}
              >
                <Package className="w-3.5 h-3.5 text-[#159B65]" />
                <span>{language === 'TE' ? 'నా ఆర్డర్లు' : language === 'HI' ? 'मेरे आर्डर' : 'My Kirana Orders'}</span>
              </Link>
            </nav>

            <div className="hidden lg:flex items-center gap-3 font-bold text-stone-600">
              <button
                onClick={openSwitchModal}
                className="hover:text-[#159B65] transition flex items-center gap-1 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-stone-400" />
                <span>Switch User</span>
              </button>
              <span className="text-stone-300">•</span>
              <Link
                href="/shopkeeper/register"
                className="text-[#FF7A00] hover:underline font-extrabold flex items-center gap-1"
              >
                <span>{t('nav.partner_with_us')}</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Customer Authentication & Switch User Modal */}
      <CustomerAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialTab={authModalTab}
      />

      {/* Real-Time Delivery Address Selector Modal */}
      <DeliveryAddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
      />
    </>
  );
};
