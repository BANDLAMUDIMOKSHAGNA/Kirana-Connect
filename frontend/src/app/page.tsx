'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SHOPS, CATEGORIES } from '../services/mockData';
import { ShopCard } from '../components/ShopCard';
import { HyperlocalRadarMap } from '../components/HyperlocalRadarMap';
import { 
  Search, 
  Mic, 
  ArrowRight, 
  Sparkles, 
  Tag, 
  ShieldCheck, 
  Truck, 
  Store, 
  CheckCircle2, 
  Clock, 
  CreditCard,
  ChevronRight,
  Flame,
  Volume2
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { addToCart } = useCart();
  const { language, t, getProductName, getCategoryName } = useLanguage();
  const [notification, setNotification] = useState<string | null>(null);
  const [showRadarMap, setShowRadarMap] = useState(false);

  // Trending staples across neighbourhood shops with English, Telugu and Hindi names
  const trendingStaples = [
    {
      id: 'p1-12',
      shopId: 'shop-01',
      name: 'Aashirvaad Superior MP Atta',
      nameTe: 'ఆశీర్వాద్ గోధుమ పిండి (5 kg)',
      nameHi: 'आशीर्वाद गेहूं का आटा (5 किलो)',
      category: 'rice-grains',
      price: 265,
      mrp: 290,
      unit: '5 kg Bag',
      stock: 15,
      inStock: true,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80',
      description: '100% whole wheat chakki fresh atta.',
      tags: ['atta', 'wheat']
    },
    {
      id: 'p1-04',
      shopId: 'shop-01',
      name: 'Freedom Refined Sunflower Oil',
      nameTe: 'ఫ్రీడం సన్‌ఫ్లవర్ నూనె (1 లీటర్)',
      nameHi: 'फ्रीडम रिफाइंड सूरजमुखी तेल (1L)',
      category: 'cooking-oils',
      price: 135,
      mrp: 150,
      unit: '1 Litre Pouch',
      stock: 30,
      inStock: true,
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80',
      description: 'Fortified with Vitamins A & D.',
      tags: ['oil', 'freedom']
    },
    {
      id: 'p1-01',
      shopId: 'shop-01',
      name: 'India Gate Sona Masoori Rice (Old Harvest)',
      nameTe: 'సోనా మసూరి పాత బియ్యం (1 kg)',
      nameHi: 'सोना मसूरी पुराना चावल (1 किलो)',
      category: 'rice-grains',
      price: 58,
      mrp: 65,
      unit: '1 kg',
      stock: 45,
      inStock: true,
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&auto=format&fit=crop&q=80',
      description: 'Naturally aged old crop, non-sticky grains.',
      tags: ['rice', 'sona masoori']
    },
    {
      id: 'p1-09',
      shopId: 'shop-01',
      name: 'Tata Sampann Premium Toor Dal',
      nameTe: 'నాణ్యమైన కందిపప్పు (1 kg)',
      nameHi: 'टाटा संपन्न अरहर/तूर दाल (1 किलो)',
      category: 'dals-pulses',
      price: 165,
      mrp: 185,
      unit: '1 kg',
      stock: 35,
      inStock: true,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&auto=format&fit=crop&q=80',
      description: 'Unpolished protein rich toor dal.',
      tags: ['toor dal', 'kandi pappu']
    }
  ];

  const handleQuickAdd = (product: any) => {
    const res = addToCart(product, product.shopId, 1);
    const displayName = getProductName(product);
    if (res.success) {
      setNotification(
        language === 'TE' 
          ? `${displayName} బుట్టలో జతచేయబడింది!`
          : language === 'HI'
          ? `${displayName} टोकरी में जोड़ा गया!`
          : `Added ${product.name} to your cart!`
      );
      setTimeout(() => setNotification(null), 2500);
    } else if (res.requiresClear) {
      if (confirm(`Your cart currently has items from ${res.existingShopName}. Clear cart to order from this Kirana?`)) {
        addToCart(product, product.shopId, 1);
        setNotification(`Cart updated with ${product.name}!`);
        setTimeout(() => setNotification(null), 2500);
      }
    }
  };

  return (
    <div className="space-y-12 pb-16">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-24 right-6 z-50 bg-[#159B65] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-amber-300" />
          <span className="font-extrabold text-xs">{notification}</span>
        </div>
      )}

      {/* Hero Section (Matching Google Stitch Screen 1) */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#086B49] via-[#159B65] to-[#064E35] text-white p-6 sm:p-12 shadow-xl border border-emerald-400/20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md text-emerald-100 text-xs font-black px-3.5 py-1.5 rounded-full border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-[#E68A00]" />
              <span>{t('home.hero_badge')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {t('home.hero_title_1')}{' '}
              <span className="text-amber-300">{t('home.hero_title_2')}</span>
            </h1>

            <p className="text-sm sm:text-base text-emerald-100/90 max-w-xl leading-relaxed">
              {t('home.hero_subtitle')}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/voice"
                className="bg-[#E68A00] hover:bg-amber-600 text-stone-950 font-black text-xs sm:text-sm px-6 py-3.5 rounded-full shadow-lg transition active:scale-95 flex items-center gap-2"
              >
                <Mic className="w-4 h-4 text-stone-950" />
                <span>{t('home.tap_to_speak')}</span>
              </Link>
              <Link
                href="/shops"
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-extrabold text-xs sm:text-sm px-5 py-3.5 rounded-full transition border border-white/30 flex items-center gap-2"
              >
                <Store className="w-4 h-4 text-amber-300" />
                <span>{t('home.browse_stores')}</span>
              </Link>
            </div>

            {/* Interactive Spoken Voice Chips (Stitch Reference) */}
            <div className="pt-3 border-t border-white/20 space-y-2">
              <span className="text-[11px] font-bold text-emerald-200 block">
                {t('home.try_saying')}
              </span>
              <div className="flex flex-wrap gap-2">
                {language === 'TE' ? (
                  <>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"2 కేజీల ఆశీర్వాద్ గోధుమ పిండి"</span>
                    </Link>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"1 లీటర్ ఫ్రీడం నూనె"</span>
                    </Link>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"నాకు 2 కేజీల బియ్యం మరియు 1 లీటర్ పాలు కావాలి"</span>
                    </Link>
                  </>
                ) : language === 'HI' ? (
                  <>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"2 किलो आशीर्वाद आटा"</span>
                    </Link>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"1 लीटर फॉर्च्यून तेल"</span>
                    </Link>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"मुझे 2 किलो चावल और 1 लीटर दूध चाहिए"</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"2 kg Aashirvaad Atta"</span>
                    </Link>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"1L Fortune Oil"</span>
                    </Link>
                    <Link href="/voice" className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5 transition">
                      <span className="text-amber-300">🎙️</span>
                      <span>"నాకు two kilos rice కావాలి"</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

          </div>

          {/* Right Visual Badge Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 text-center max-w-sm w-full space-y-4 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-[#E68A00] text-stone-950 font-black text-2xl flex items-center justify-center mx-auto shadow-md">
                🏪
              </div>
              <div>
                <h3 className="text-lg font-black text-white">
                  {language === 'TE' ? 'నేరుగా కిరాణా కౌంటర్ బిల్లింగ్' : language === 'HI' ? 'सीधा किराना काउंटर बिलिंग' : 'Direct Kirana Counter Billing'}
                </h3>
                <p className="text-xs text-emerald-100 mt-1">
                  {language === 'TE' 
                    ? 'శ్రీ వెంకటేష్ రావు మరియు రమేష్ భాయ్ వంటి దుకాణదారులు స్వయంగా ప్యాక్ చేస్తారు. సరైన ఎంఆర్‌పి మరియు ఖచ్చితమైన తూకం హామీ.'
                    : language === 'HI'
                    ? 'दुकानदार स्वयं हाथों से सामान पैक करते हैं। सही एमआरपी और सही वज़न की पूरी गारंटी।'
                    : 'Packed personally by local shopkeepers. Exact MRP & accurate weighing scale assurance.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-left pt-2 text-[11px]">
                <div className="bg-black/20 p-2.5 rounded-xl">
                  <span className="text-emerald-300 font-bold block">
                    {language === 'TE' ? 'సగటు డెలివరీ' : language === 'HI' ? 'औसत डिलीवरी' : 'Avg Delivery'}
                  </span>
                  <span className="text-white font-extrabold text-sm">24 Mins</span>
                </div>
                <div className="bg-black/20 p-2.5 rounded-xl">
                  <span className="text-emerald-300 font-bold block">
                    {language === 'TE' ? 'చెల్లింపులు' : language === 'HI' ? 'भुगतान मोड' : 'Payment Modes'}
                  </span>
                  <span className="text-white font-extrabold text-sm">Cash / UPI / Khata</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Daily Essentials Aisles (8 Category Shortcuts - Stitch Reference) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#252B29] tracking-tight">
              {t('home.aisles_title')}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              {t('home.aisles_subtitle')}
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs font-black text-[#159B65] hover:text-[#086B49] flex items-center gap-1"
          >
            <span>{language === 'TE' ? 'అన్ని విభాగాలు చూడండి' : language === 'HI' ? 'सभी विभाग देखें' : 'View All Aisles'}</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="bg-white rounded-2xl p-4 text-center border border-stone-200/90 shadow-xs hover:border-[#159B65] hover:shadow-md transition group flex flex-col items-center justify-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#F4F8F6] group-hover:bg-emerald-100/70 text-2xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110">
                {cat.icon}
              </div>
              <h3 className="text-xs font-bold text-[#252B29] group-hover:text-[#159B65] line-clamp-1 transition">
                {language === 'TE' ? cat.nameTe : language === 'HI' ? cat.nameHi : cat.name}
              </h3>
              <span className="text-[10px] text-stone-400 mt-0.5 line-clamp-1">
                {language === 'TE' ? cat.name : cat.nameTe}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trusted Neighbourhood Kiranas (Directory Preview - Stitch Screen 1) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#159B65] uppercase tracking-wider mb-0.5">
              <Store className="w-4 h-4" />
              <span>{t('shops.radar_title')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#252B29] tracking-tight">
              {t('home.trusted_kiranas')}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-[#F4F8F6] p-1 rounded-xl border border-stone-200 flex items-center gap-1 text-xs font-bold">
              <button
                onClick={() => setShowRadarMap(false)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  !showRadarMap ? 'bg-[#159B65] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Store Cards
              </button>
              <button
                onClick={() => setShowRadarMap(true)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                  showRadarMap ? 'bg-[#159B65] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>🗺️ Live Radar Map</span>
              </button>
            </div>

            <Link
              href="/shops"
              className="text-xs font-black text-[#159B65] hover:text-[#086B49] flex items-center gap-1 ml-1"
            >
              <span>{t('home.see_all_stores')}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {showRadarMap ? (
          <HyperlocalRadarMap
            shops={SHOPS.map(s => ({ ...s, status: s.status as 'Open' | 'Closed' }))}
            className="w-full"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SHOPS.slice(0, 3).map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </section>

      {/* Trending in Your Neighbourhood (Bestselling Pantry Staples) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[#252B29] tracking-tight">
                {t('home.trending_staples')}
              </h2>
              <p className="text-xs text-stone-500">
                {language === 'TE' 
                  ? 'శ్రీ లక్ష్మి సూపర్ బజార్ నుండి ఎక్కువగా ఆర్డర్ చేయబడిన నిత్యావసర సరుకులు'
                  : language === 'HI'
                  ? 'श्री लक्ष्मी सुपर बाज़ार से सबसे ज़्यादा आर्डर किया गया सामान'
                  : 'Most frequently ordered daily staples from Sri Lakshmi Super Bazaar'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {trendingStaples.map((prod) => {
            const primaryTitle = getProductName(prod);
            const secondaryTitle = language === 'TE' ? prod.name : prod.nameTe;

            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
              >
                <div>
                  <div className="h-40 w-full rounded-xl overflow-hidden bg-stone-100 mb-3 relative">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 right-2 bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-emerald-300">
                      {language === 'TE' ? 'స్టాక్ ఉంది' : language === 'HI' ? 'स्टॉक में है' : 'In Stock'}
                    </span>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase text-[#159B65] tracking-wider block mb-1">
                    {language === 'TE' ? 'నిత్యావసరాలు' : language === 'HI' ? 'दैनिक राशन' : 'Daily Pantry'}
                  </span>
                  <h3 className="text-xs font-bold text-stone-900 group-hover:text-[#159B65] line-clamp-2 transition leading-snug">
                    {primaryTitle}
                  </h3>
                  <span className="text-[11px] text-stone-400 font-medium block mt-0.5 truncate">
                    {secondaryTitle}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <div className="text-base font-black text-[#252B29]">
                      ₹{prod.price}
                      <span className="text-xs font-normal text-stone-500 ml-1">/ {prod.unit}</span>
                    </div>
                    {prod.mrp > prod.price && (
                      <div className="text-[10px] text-stone-400 line-through">
                        MRP: ₹{prod.mrp}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuickAdd(prod)}
                    className="bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-extrabold px-3.5 py-1.5 rounded-xl transition shadow-xs active:scale-95 cursor-pointer"
                  >
                    {t('home.add')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3-Step Voice Ordering Explainer (Stitch Reference) */}
      <section className="bg-[#F4F8F6] rounded-3xl p-8 border border-emerald-200/80">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
          <span className="text-xs font-black text-[#159B65] uppercase tracking-wider bg-white px-3 py-1 rounded-full shadow-xs">
            {language === 'TE' ? 'వాయిస్ కామర్స్' : language === 'HI' ? 'वॉइस कॉमर्स' : 'Voice Commerce'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#252B29]">
            {t('home.how_it_works')}
          </h2>
          <p className="text-xs text-stone-500">
            {language === 'TE'
              ? 'టైప్ చేయవలసిన అవసరం లేదు. మీ స్థానిక భాషలో నేరుగా మాట్లాడండి.'
              : language === 'HI'
              ? 'टाइप करने की कोई जरूरत नहीं। अपनी भाषा में सीधे बोलें।'
              : 'No typing needed. Speak naturally in Telugu, Hindi or English.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 font-black text-xl flex items-center justify-center">
              1
            </div>
            <h3 className="font-extrabold text-sm text-[#252B29]">
              {language === 'TE' ? '1. మైక్ నొక్కి మాట్లాడండి' : language === 'HI' ? '1. माइक दबाएं और बोलें' : '1. Tap & Speak Naturally'}
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              {language === 'TE'
                ? 'తెలుగు, హిందీ లేదా ఇంగ్లీషులో మాట్లాడండి. మా ఏఐ ఇంజిన్ మీ సరుకులు మరియు బరువులను స్వయంచాలకంగా గుర్తిస్తుంది.'
                : language === 'HI'
                ? 'तेलुगु, हिन्दी या अंग्रेजी में बोलें। हमारा AI इंजन सामान और मात्रा की पहचान कर लेता है।'
                : 'Speak in Telugu, Hindi, English, or mixed language. Our voice AI extracts items, weights, and quantities.'}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 font-black text-xl flex items-center justify-center">
              2
            </div>
            <h3 className="font-extrabold text-sm text-[#252B29]">
              {language === 'TE' ? '2. స్థానిక స్టాక్‌తో సరిపోల్చండి' : language === 'HI' ? '2. दुकान के सामान से मिलान' : '2. Matched with Local Stock'}
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              {language === 'TE'
                ? 'మీరు ఎంచుకున్న కిరాణా దుకాణం కేటలాగ్ నుండి ఖచ్చితమైన బ్రాండ్, ఎంఆర్‌పి మరియు లభ్యత నిర్ధారించబడుతుంది.'
                : language === 'HI'
                ? 'आपकी चुनी हुई किराना दुकान से सटीक ब्रांड, एमआरपी और स्टॉक तुरंत जाँचा जाता है।'
                : 'Real Kirana catalogue matching verifies brand, price, and available weight from your chosen store.'}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 font-black text-xl flex items-center justify-center">
              3
            </div>
            <h3 className="font-extrabold text-sm text-[#252B29]">
              {language === 'TE' ? '3. 25 నిమిషాల్లో ఇంటి వద్దకే' : language === 'HI' ? '3. 25 मिनट में होम डिलीवरी' : '3. Doorstep Delivery in 25 Mins'}
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              {language === 'TE'
                ? 'దుకాణదారుడు స్వయంగా ప్యాక్ చేసి స్థానిక బాయ్ ద్వారా పంపుతాడు. నగదు, UPI లేదా కిరాణా ఖాతా ద్వారా చెల్లించండి.'
                : language === 'HI'
                ? 'दुकानदार तुरंत पैक करके सामान भेजता है। कैश, यूपीआई या किराना खाता से भुगतान करें।'
                : 'The shopkeeper packs directly from their shelf and dispatches via local boy. Cash, UPI, or Kirana Khata.'}
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
