'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  ShoppingBag, 
  CreditCard, 
  Clock, 
  ChevronRight, 
  ShieldCheck, 
  LogOut, 
  BookOpen, 
  CheckCircle2,
  Users,
  LogIn,
  UserPlus,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { INITIAL_ORDERS } from '../../services/mockData';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth, CustomerUser } from '../../context/AuthContext';
import { CustomerAuthModal } from '../../components/CustomerAuthModal';

export default function CustomerProfilePage() {
  const [activeTab, setActiveTab] = useState<'details' | 'orders' | 'khata' | 'switch'>('details');
  const { language, t } = useLanguage();
  const { user, availableUsers, switchUser, logout, deliveryLocation } = useAuth();

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'switch' | 'login' | 'register'>('switch');

  const displayName = user?.name || 'Rahul Sharma';
  const displayInitial = displayName.charAt(0).toUpperCase();
  const displayPhone = user?.phone || '9876543210';
  const displayEmail = user?.email || 'rahul@gmail.com';
  const displayAddress = deliveryLocation?.address || user?.address || 'Plot 42, Silicon Valley, Madhapur, Hyderabad - 500081';
  const displayTown = deliveryLocation?.town || user?.town || 'Madhapur, Hyderabad';

  const openSwitchModal = () => {
    setAuthModalTab('switch');
    setShowAuthModal(true);
  };

  const openLoginModal = () => {
    setAuthModalTab('login');
    setShowAuthModal(true);
  };

  const openRegisterModal = () => {
    setAuthModalTab('register');
    setShowAuthModal(true);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Profile Card Header */}
      <div className="bg-gradient-to-r from-[#086B49] to-[#159B65] text-white rounded-3xl p-6 sm:p-8 shadow-md mb-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-white text-[#159B65] font-black text-3xl flex items-center justify-center shadow-lg border-4 border-white/40 shrink-0">
          {displayInitial}
        </div>
        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <h1 className="text-2xl font-black">{displayName}</h1>
            <span className="bg-[#E68A00] text-stone-950 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {language === 'TE' ? 'ధృవీకరించబడిన నివాసి' : language === 'HI' ? 'सत्यापित निवासी' : 'Verified Resident'}
            </span>
          </div>
          <p className="text-emerald-100 text-xs">
            {language === 'TE' 
              ? `డెలివరీ చిరునామా: ${displayAddress}` 
              : language === 'HI'
              ? `डिलीवरी पता: ${displayAddress}`
              : `Delivering to: ${displayAddress}`}
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-3 text-xs text-white/90">
            <span className="flex items-center gap-1 font-mono">
              <Phone className="w-3.5 h-3.5 text-amber-300" /> +91 {displayPhone}
            </span>
            <span className="flex items-center gap-1 font-mono">
              <Mail className="w-3.5 h-3.5 text-amber-300" /> {displayEmail}
            </span>
          </div>
        </div>

        {/* Action Buttons: Switch User & Login/Signup */}
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={openSwitchModal}
            className="bg-white/20 hover:bg-white/30 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer backdrop-blur-xs border border-white/20 active:scale-95"
            title="Switch User Account"
          >
            <Users className="w-4 h-4 text-amber-300" />
            <span>{language === 'TE' ? 'వినియోగదారుని మార్చండి' : language === 'HI' ? 'यूज़र बदलें' : 'Switch User'}</span>
          </button>
          <button
            onClick={openLoginModal}
            className="bg-white hover:bg-emerald-50 text-[#086B49] font-black text-xs px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-95"
            title="Customer Login / Register"
          >
            <LogIn className="w-4 h-4" />
            <span>{language === 'TE' ? 'లాగిన్' : language === 'HI' ? 'लॉग इन' : 'Login / Register'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 mb-6 gap-2 text-xs sm:text-sm font-bold overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('details')}
          className={`pb-3 px-4 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'details'
              ? 'border-[#159B65] text-[#159B65]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          {language === 'TE' ? 'డెలివరీ చిరునామాలు' : language === 'HI' ? 'डिलीवरी पते' : 'Delivery Addresses & Details'}
        </button>
        <button
          onClick={() => setActiveTab('switch')}
          className={`pb-3 px-4 border-b-2 whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'switch'
              ? 'border-[#159B65] text-[#159B65]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{language === 'TE' ? 'ఖాతాల స్విచ్' : language === 'HI' ? 'अकाउंट बदलें' : `Switch Customer (${availableUsers.length})`}</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-4 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'orders'
              ? 'border-[#159B65] text-[#159B65]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          {language === 'TE' ? `గత ఆర్డర్లు (${INITIAL_ORDERS.length})` : language === 'HI' ? `पिछले आर्डर (${INITIAL_ORDERS.length})` : `Past Orders (${INITIAL_ORDERS.length})`}
        </button>
        <button
          onClick={() => setActiveTab('khata')}
          className={`pb-3 px-4 border-b-2 whitespace-nowrap transition cursor-pointer ${
            activeTab === 'khata'
              ? 'border-[#159B65] text-[#159B65]'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          {language === 'TE' ? 'నెలవారీ కిరాణా ఖాతా లెడ్జర్' : language === 'HI' ? 'मासिक किराना खाता बही' : 'Monthly Kirana Khata Ledger'}
        </button>
      </div>

      {/* Tab Content: Details */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#159B65]" />
                <span>{t('profile.saved_addresses')}</span>
              </h3>
              <button
                onClick={openSwitchModal}
                className="text-xs text-[#159B65] hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Switch to another profile</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border-2 border-[#159B65] bg-emerald-50/40 text-xs space-y-1">
                <div className="flex items-center justify-between font-bold text-stone-900">
                  <span>{language === 'TE' ? 'ఇల్లు (ప్రధానం)' : language === 'HI' ? 'घर (प्राथमिक)' : 'Home (Primary)'}</span>
                  <span className="text-[10px] bg-[#159B65] text-white px-2 py-0.5 rounded-full font-bold">
                    {language === 'TE' ? 'ప్రధానం' : language === 'HI' ? 'डिफ़ॉल्ट' : 'Default'}
                  </span>
                </div>
                <p className="text-stone-800 font-bold pt-1">{displayName}</p>
                <p className="text-stone-700 font-medium">{displayAddress}</p>
                <p className="text-stone-600 font-mono text-[11px]">+91 {displayPhone}</p>
                <p className="text-stone-500 text-[11px] pt-1 italic">
                  {language === 'TE' 
                    ? 'సూచన: "ఇంట్లో ఎవరూ లేకపోతే సెక్యూరిటీ వద్ద సరుకులు ఉంచండి"'
                    : language === 'HI'
                    ? 'नोट: "अनुपलब्ध होने पर सुरक्षा गार्ड के पास सामान छोड़ दें"'
                    : 'Note: "Leave grocery bag with security if unavailable"'}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-stone-200 text-xs space-y-1 bg-stone-50/50">
                <div className="font-bold text-stone-900">
                  {language === 'TE' ? 'తల్లిదండ్రుల ఇల్లు' : language === 'HI' ? 'माता-पिता का घर' : "Parents' Home"}
                </div>
                <p className="text-stone-700 font-medium pt-1">House #12, 4th Line, Arundelpet</p>
                <p className="text-stone-600">Guntur - 522002</p>
                <p className="text-stone-500 text-[11px] pt-1">Contact: Venkata Subba Rao (9848011223)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: Switch Customer Accounts */}
      {activeTab === 'switch' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
            <div>
              <h3 className="font-black text-stone-900 text-base flex items-center gap-2">
                <Users className="w-5 h-5 text-[#159B65]" />
                <span>Switch Customer Account</span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Switch seamlessly between customer profiles to test orders, addresses, and localized kirana shopping.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={openLoginModal}
                className="px-3.5 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#159B65]" />
                <span>Login with Password</span>
              </button>
              <button
                onClick={openRegisterModal}
                className="px-3.5 py-2 bg-[#159B65] hover:bg-[#086B49] text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-300" />
                <span>Sign Up New User</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availableUsers.map((u) => {
              const isSelected = user?.id === u.id || user?.phone === u.phone;
              return (
                <div
                  key={u.id}
                  className={`p-4 rounded-2xl border-2 transition text-left flex flex-col justify-between ${
                    isSelected 
                      ? 'border-[#159B65] bg-emerald-50/50 shadow-xs ring-1 ring-[#159B65]/30' 
                      : 'border-stone-200 bg-white hover:border-emerald-300 hover:bg-stone-50/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 rounded-full bg-[#159B65] text-white font-black text-sm flex items-center justify-center shadow-xs">
                        {u.name.charAt(0)}
                      </div>
                      {isSelected ? (
                        <span className="bg-[#159B65] text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Active Now
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">
                          Customer
                        </span>
                      )}
                    </div>
                    <div className="font-extrabold text-stone-900 text-sm">{u.name}</div>
                    <div className="text-xs text-stone-500 font-mono mt-0.5 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-stone-400" /> +91 {u.phone}
                    </div>
                    {u.email && (
                      <div className="text-[11px] text-stone-500 font-mono truncate flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-stone-400" /> {u.email}
                      </div>
                    )}
                    <div className="text-xs text-stone-600 mt-2 line-clamp-2 bg-white/70 p-2 rounded-xl border border-stone-100">
                      {u.address || u.town || 'Hyderabad'}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100">
                    {isSelected ? (
                      <div className="text-center text-xs font-bold text-[#159B65] py-1.5 bg-emerald-100/50 rounded-xl">
                        ✓ Currently Selected
                      </div>
                    ) : (
                      <button
                        onClick={() => switchUser(u)}
                        className="w-full py-2 bg-[#159B65] hover:bg-[#086B49] text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Switch to {u.name.split(' ')[0]}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Content: Orders */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {INITIAL_ORDERS.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs hover:border-emerald-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-black text-stone-900 text-sm">#{order.id}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {order.status}
                  </span>
                </div>
                <div className="text-xs text-stone-600 font-semibold">
                  {language === 'TE' ? 'దుకాణం:' : language === 'HI' ? 'दुकान:' : 'From:'} {order.shopName}
                </div>
                <div className="text-[11px] text-stone-400 mt-0.5">
                  {order.items.length} {language === 'TE' ? 'వస్తువులు' : language === 'HI' ? 'सामान' : 'items'} • {order.paymentMethod}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-base font-black text-stone-900">₹{order.totalAmount}</div>
                  <div className="text-[10px] text-stone-400">
                    {language === 'TE' ? '22 నిమిషాల్లో డెలివరీ చేయబడింది' : language === 'HI' ? '22 मिनट में डिलीवर' : 'Delivered in 22 mins'}
                  </div>
                </div>
                <Link
                  href={`/orders/${order.id}`}
                  className="bg-[#EAF7F0] hover:bg-[#159B65] text-[#086B49] hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1"
                >
                  <span>{t('profile.view_tracking')}</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab Content: Khata Ledger */}
      {activeTab === 'khata' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <div>
              <h3 className="font-black text-stone-900 text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#FF7A00]" />
                <span>{t('profile.khata_heading')}</span>
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {language === 'TE' 
                  ? 'శ్రీ లక్ష్మి సూపర్ బజార్‌తో లింక్ చేయబడింది (కె. వెంకటేష్ రావు)'
                  : language === 'HI'
                  ? 'श्री लक्ष्मी सुपर बाज़ार (के. वेंकटेश राव) के साथ लिंक'
                  : 'Linked with Sri Lakshmi Super Bazaar (Mr. Venkatesh Rao)'}
              </p>
            </div>
            <span className="bg-emerald-100 text-[#086B49] text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t('profile.khata_active_badge')}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#F4F8F6] p-4 rounded-2xl border border-emerald-100 text-xs">
              <span className="text-stone-500 font-bold block mb-1">
                {t('profile.khata_limit')}
              </span>
              <span className="text-lg font-black text-stone-900">₹8,000</span>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-xs">
              <span className="text-amber-800 font-bold block mb-1">
                {t('profile.khata_current_due')}
              </span>
              <span className="text-lg font-black text-amber-900">₹2,480</span>
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-xs">
              <span className="text-emerald-800 font-bold block mb-1">
                {language === 'TE' ? 'అందుబాటులో ఉన్న క్రెడిట్:' : language === 'HI' ? 'उपलब्ध शेष क्रेडिट:' : 'Available Credit:'}
              </span>
              <span className="text-lg font-black text-[#086B49]">₹5,520</span>
            </div>
          </div>

          <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-emerald-900">
              <div className="font-bold">{t('profile.khata_due_date')}</div>
              <p className="text-[11px] text-emerald-700 mt-0.5">
                {language === 'TE'
                  ? '*నెలవారీ పద్దు నగదు లేదా కౌంటర్ UPI ద్వారా స్థానిక కిరాణా యజమానితో నేరుగా పరిష్కరించబడుతుంది.'
                  : language === 'HI'
                  ? '*मासिक बही-खाते का भुगतान नकद या काउंटर यूपीआई से सीधे स्थानीय किराना मालिक को किया जाता है।'
                  : '*Settlement happens directly with your local Kirana storekeeper on the 1st of every month via cash or UPI.'}
              </p>
            </div>
            <button
              onClick={() => alert(language === 'TE' ? 'UPI చెల్లింపు క్యూఆర్ కోడ్ తెరవబడుతోంది...' : language === 'HI' ? 'UPI भुगतान क्यूआर कोड खुल रहा है...' : 'Opening instant UPI settlement QR code...')}
              className="px-4 py-2 bg-[#159B65] hover:bg-[#086B49] text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer whitespace-nowrap"
            >
              {t('profile.khata_clear_btn')}
            </button>
          </div>
        </div>
      )}

      {/* Dedicated Customer Auth Modal */}
      <CustomerAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialTab={authModalTab}
      />
    </div>
  );
}