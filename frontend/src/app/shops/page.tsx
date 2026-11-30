'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { SHOPS } from '../../services/mockData';
import { useLanguage } from '../../context/LanguageContext';
import { HyperlocalRadarMap, RadarShop } from '../../components/HyperlocalRadarMap';
import {
  Search,
  MapPin,
  Clock,
  Star,
  CheckCircle2,
  Navigation,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  Bike,
  Map as MapIcon,
  Grid,
  Crosshair,
  Sparkles,
  ShoppingBag,
  Volume2
} from 'lucide-react';

export default function ShopsPage() {
  const [search, setSearch] = useState('');
  const [selectedPill, setSelectedPill] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'speed'>('distance');
  const [viewMode, setViewMode] = useState<'split' | 'map'>('split');
  const [selectedShopOnMap, setSelectedShopOnMap] = useState<RadarShop | null>(null);

  const { language, t } = useLanguage();

  const filterPills = [
    { id: 'All', label: t('shops.filter_all') },
    { id: 'open', label: t('shops.filter_open') },
    { id: 'near', label: t('shops.filter_near') },
    { id: 'rating', label: t('shops.filter_rating') },
    { id: 'free', label: t('shops.filter_free') },
    { id: 'verified', label: t('shops.filter_verified') }
  ];

  const allShops: RadarShop[] = [
    ...SHOPS.map(s => ({
      ...s,
      status: s.status as 'Open' | 'Closed'
    })),
    {
      id: 'shop-04',
      name: 'Balaji Kirana & Provisions',
      ownerName: 'Ramesh Balaji',
      phone: '9440156789',
      town: 'Madhapur',
      address: 'Shop #4, Metro Pillar 1045, Madhapur, Hyderabad',
      distance: 0.6,
      distanceText: '0.6 km',
      deliveryTime: '15-20 mins',
      rating: 4.7,
      ratingCount: 184,
      status: 'Open',
      minOrder: 100,
      deliveryFee: 0,
      freeDeliveryAbove: 300,
      image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&auto=format&fit=crop&q=60',
      approved: true,
      description: 'Serving fresh dairy, daily grains, spices and household staples since 2004',
      latitude: 17.4492,
      longitude: 78.3795
    },
    {
      id: 'shop-05',
      name: 'Gayatri Daily Needs & General Store',
      ownerName: 'K. Gayatri Devi',
      phone: '9848123098',
      town: 'Jubilee Hills',
      address: 'Road #36, Near Checkpost, Jubilee Hills, Hyderabad',
      distance: 1.4,
      distanceText: '1.4 km',
      deliveryTime: '25-30 mins',
      rating: 4.9,
      ratingCount: 310,
      status: 'Open',
      minOrder: 150,
      deliveryFee: 20,
      freeDeliveryAbove: 500,
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=60',
      approved: true,
      description: 'Specializes in premium cold-pressed cooking oils, organic dals and dry fruits',
      latitude: 17.4319,
      longitude: 78.4073
    },
    {
      id: 'shop-06',
      name: 'Venkat Sai Super Store',
      ownerName: 'V. Sai Srinivas',
      phone: '9849567812',
      town: 'Madhapur',
      address: 'Ayyappa Society Main Road, Madhapur, Hyderabad',
      distance: 0.9,
      distanceText: '0.9 km',
      deliveryTime: '20 mins',
      rating: 4.6,
      ratingCount: 140,
      status: 'Open',
      minOrder: 100,
      deliveryFee: 0,
      freeDeliveryAbove: 400,
      image: 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=800&auto=format&fit=crop&q=60',
      approved: true,
      description: 'Fresh atta flour mill, direct farm rice varieties, monthly khata notebook',
      latitude: 17.4520,
      longitude: 78.3840
    }
  ];

  let filtered = allShops.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase()) ||
      (s.ownerName || '').toLowerCase().includes(search.toLowerCase());

    if (!matchSearch) return false;

    if (selectedPill === 'open') return s.status === 'Open';
    if (selectedPill === 'near') return s.distance <= 1.0;
    if (selectedPill === 'rating') return s.rating >= 4.7;
    if (selectedPill === 'free') return s.deliveryFee === 0 || (s.freeDeliveryAbove || 0) <= 300;
    if (selectedPill === 'verified') return s.approved;

    return true;
  });

  if (sortBy === 'distance') {
    filtered.sort((a, b) => a.distance - b.distance);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sortBy === 'speed') {
    filtered.sort((a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime));
  }

  return (
    <div className="space-y-6">
      {/* Hyperlocal Header - Stitch Screen 2 Style */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#159B65]/15 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF7F0] border border-[#159B65]/20 text-[#086B49] text-xs font-bold mb-2">
              <MapPin className="w-3.5 h-3.5 text-[#159B65]" />
              <span>Madhapur &amp; Jubilee Hills, Hyderabad (500081)</span>
              <span className="text-[10px] text-[#159B65] underline cursor-pointer">
                {language === 'TE' ? 'ప్రాంతం మార్చండి' : language === 'HI' ? 'स्थान बदलें' : 'Change Pocket'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252B29]">
              {t('shops.title')}
            </h1>
            <p className="text-xs sm:text-sm text-[#4E5B56] mt-1">
              {t('shops.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Switcher: Split vs Full Map */}
            <div className="bg-[#F4F8F6] p-1 rounded-2xl border border-stone-200 flex items-center gap-1 text-xs font-bold">
              <button
                onClick={() => setViewMode('split')}
                className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  viewMode === 'split'
                    ? 'bg-[#159B65] text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Directory &amp; Radar</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                  viewMode === 'map'
                    ? 'bg-[#159B65] text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>Full Radar Map</span>
              </button>
            </div>

            <Link
              href="/shopkeeper/register"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FF7A00] hover:bg-[#E68A00] text-white text-xs font-bold shadow-sm transition-all"
            >
              <span>{t('shops.partner_cta')}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('shops.search_placeholder')}
              className="w-full pl-11 pr-4 py-3 bg-[#F4F8F6] border border-gray-200 rounded-2xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#159B65] focus:bg-white transition-all text-[#252B29]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-2 bg-[#F4F8F6] border border-gray-200 rounded-2xl px-3 py-2 w-full sm:w-auto">
              <SlidersHorizontal className="w-4 h-4 text-[#159B65]" />
              <span className="text-xs font-bold text-[#4E5B56]">
                {language === 'TE' ? 'క్రమం:' : language === 'HI' ? 'क्रम:' : 'Sort:'}
              </span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-bold text-[#252B29] focus:outline-none cursor-pointer"
              >
                <option value="distance">{t('shops.sort_nearest')}</option>
                <option value="rating">{t('shops.sort_rating')}</option>
                <option value="speed">{t('shops.sort_speed')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {filterPills.map(pill => (
            <button
              key={pill.id}
              onClick={() => setSelectedPill(pill.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedPill === pill.id
                  ? 'bg-[#159B65] text-white shadow-sm'
                  : 'bg-[#F4F8F6] text-[#4E5B56] hover:bg-gray-200'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* FULL RADAR MAP VIEW (When active) */}
      {viewMode === 'map' && (
        <div className="space-y-4">
          <HyperlocalRadarMap
            shops={filtered}
            selectedShopId={selectedShopOnMap?.id}
            onSelectShop={(s) => setSelectedShopOnMap(s)}
            className="w-full"
          />
        </div>
      )}

      {/* SPLIT DIRECTORY + RADAR MAP VIEW */}
      {viewMode === 'split' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left: Stores Card Grid (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#4E5B56]">
              <span>
                {language === 'TE' 
                  ? <>మీ పరిసరాల్లో <strong>{filtered.length}</strong> కిరాణా దుకాణాలు అందుబాటులో ఉన్నాయి</>
                  : language === 'HI'
                  ? <>आपके क्षेत्र में <strong>{filtered.length}</strong> किराना दुकानें उपलब्ध हैं</>
                  : <>Showing <strong>{filtered.length}</strong> Kiranas around your current location</>}
              </span>
              <span className="text-emerald-700 font-semibold">
                {language === 'TE' ? '● డెలివరీ అందుబాటులో ఉంది' : language === 'HI' ? '● डिलीवरी चालू है' : '● Live Dispatch Active'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map(shop => {
                const isSelectedOnMap = selectedShopOnMap?.id === shop.id;
                return (
                  <div
                    key={shop.id}
                    onClick={() => setSelectedShopOnMap(shop)}
                    className={`bg-white rounded-2xl border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between cursor-pointer ${
                      isSelectedOnMap 
                        ? 'border-[#159B65] ring-2 ring-[#159B65]/30' 
                        : 'border-gray-200/90 hover:border-[#159B65]/40'
                    }`}
                  >
                    <div>
                      {/* Shop Cover Image */}
                      <div className="relative h-36 w-full bg-gray-100">
                        <Image
                          src={shop.image || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800'}
                          alt={shop.name}
                          fill
                          className="object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                        
                        {/* Status & Distance Badges */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs ${
                            shop.status === 'Open' ? 'bg-emerald-600' : 'bg-red-600'
                          }`}>
                            {shop.status === 'Open' ? (language === 'TE' ? '● తెరిచి ఉంది' : language === 'HI' ? '● खुला है' : '● Open') : (language === 'TE' ? 'మూసివేయబడింది' : language === 'HI' ? 'बंद है' : 'Closed')}
                          </span>
                          {shop.approved && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0F2C59] text-white flex items-center gap-1 shadow-xs">
                              <ShieldCheck className="w-3 h-3 text-[#FF7A00]" />
                              <span>{language === 'TE' ? 'ధృవీకరించబడింది' : language === 'HI' ? 'सत्यापित' : 'Verified'}</span>
                            </span>
                          )}
                        </div>

                        <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-[#252B29] flex items-center gap-1 shadow-xs">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{shop.rating}</span>
                          <span className="text-[9px] text-gray-400 font-normal">({shop.ratingCount || 120})</span>
                        </div>

                        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                          <h3 className="font-extrabold text-sm leading-tight drop-shadow-xs">
                            {shop.name}
                          </h3>
                          <p className="text-[10px] text-gray-200 drop-shadow-xs truncate">
                            {language === 'TE' ? 'యజమాని:' : language === 'HI' ? 'मालिक:' : 'Owner:'} {shop.ownerName}
                          </p>
                        </div>
                      </div>

                      {/* Shop Details */}
                      <div className="p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs text-[#4E5B56]">
                          <div className="flex items-center gap-1">
                            <Navigation className="w-3 h-3 text-[#159B65]" />
                            <span className="font-bold text-[#252B29]">{shop.distance} km</span>
                            <span className="text-[11px]">{language === 'TE' ? 'దూరం' : language === 'HI' ? 'दूरी' : 'away'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-blue-600" />
                            <span className="font-bold text-[#252B29]">{shop.deliveryTime}</span>
                          </div>
                        </div>

                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                          {shop.description}
                        </p>

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-[#4E5B56]">
                          <span>{language === 'TE' ? 'కనిష్ట:' : language === 'HI' ? 'न्यूनतम:' : 'Min:'} <strong>₹{shop.minOrder}</strong></span>
                          <span className="text-emerald-700 font-bold">
                            {shop.deliveryFee === 0 
                              ? (language === 'TE' ? 'ఉచిత డెలివరీ' : language === 'HI' ? 'मुफ़्त' : 'FREE') 
                              : `₹${shop.deliveryFee}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Action */}
                    <div className="p-3.5 pt-0">
                      <Link
                        href={`/shops/${shop.id}`}
                        className="w-full py-2 rounded-xl bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-bold flex items-center justify-center gap-1 shadow-xs transition-colors"
                      >
                        <span>{t('shops.browse_aisles')}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Real-Time Hyperlocal Radar Map (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <HyperlocalRadarMap
              shops={filtered}
              selectedShopId={selectedShopOnMap?.id}
              onSelectShop={(s) => setSelectedShopOnMap(s)}
            />

            {/* Why buy from local Kirana Info Card */}
            <div className="bg-white rounded-3xl p-5 border border-stone-200/80 shadow-xs space-y-2.5 text-xs text-[#4E5B56]">
              <div className="font-extrabold text-stone-900 text-xs flex items-center gap-1.5 pb-2 border-b border-stone-100">
                <Bike className="w-4 h-4 text-[#159B65]" />
                <span>Hyperlocal 25-Minute Direct Dispatch</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#159B65] shrink-0 mt-0.5" />
                <span>
                  {language === 'TE' 
                    ? <><strong>ఖచ్చితమైన ఎంఆర్‌పి:</strong> గిడ్డంగుల అదనపు ధరలు ఉండవు</>
                    : language === 'HI'
                    ? <><strong>सही एमआरपी:</strong> कोई अतिरिक्त गोदाम शुल्क नहीं</>
                    : <><strong>Zero Dark Store Markup:</strong> Direct Kirana store MRP prices</>}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#159B65] shrink-0 mt-0.5" />
                <span>
                  {language === 'TE'
                    ? <><strong>తెలుగు &amp; హిందీ వాయిస్ ఆర్డర్:</strong> మీ భాషలోనే మాట్లాడండి</>
                    : language === 'HI'
                    ? <><strong>तेलुगु और हिन्दी में बोलें:</strong> अपनी भाषा में आर्डर करें</>
                    : <><strong>Telugu &amp; Hindi Voice Orders:</strong> Just speak your list</>}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#159B65] shrink-0 mt-0.5" />
                <span>
                  {language === 'TE'
                    ? <><strong>నెలవారీ కిరాణా ఖాతా:</strong> నమ్మకమైన స్థానికులకు నెల చివర చెల్లింపు</>
                    : language === 'HI'
                    ? <><strong>मासिक किराना खाता:</strong> महीने के अंत में भुगतान की सुविधा</>
                    : <><strong>Monthly Kirana Khata:</strong> Pay at month-end for trusted neighbors</>}
                </span>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
