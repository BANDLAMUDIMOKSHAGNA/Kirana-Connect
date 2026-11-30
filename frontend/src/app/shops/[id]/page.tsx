'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { api } from '../../../services/api';
import { SHOPS, PRODUCTS_BY_SHOP, CATEGORIES } from '../../../services/mockData';
import { VoiceAssistantModal } from '../../../components/VoiceAssistantModal';
import { useCart } from '../../../hooks/useCart';
import { useLanguage } from '../../../context/LanguageContext';
import {
  Star,
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
  Mic,
  Search,
  Plus,
  Minus,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  ShoppingBag,
  Sparkles
} from 'lucide-react';

export default function IndividualShopPage() {
  const params = useParams();
  const rawShopId = (params?.id as string) || 'shop-01';
  const shopId = rawShopId;
  const shop = SHOPS.find(s => 
    s.id === shopId || 
    s.id === shopId.replace('_', '-') || 
    s.id === `shop-${shopId.replace('shop_', '')}` || 
    s.id === `shop-0${shopId.replace('shop_', '')}` ||
    s.id.replace('-', '_') === shopId
  ) || SHOPS[0];
  const allProducts = PRODUCTS_BY_SHOP[shopId] || PRODUCTS_BY_SHOP[shop.id] || PRODUCTS_BY_SHOP['shop-01'];

  const [productsList, setProductsList] = useState<any[]>(allProducts);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const { cart, addItem, updateQuantity, getItemQuantity, itemCount, total } = useCart();
  const { language, t, getProductName, getCategoryName } = useLanguage();

  React.useEffect(() => {
    let isMounted = true;
    api.getProductsByShop(shopId).then(items => {
      if (isMounted && items && items.length > 0) {
        setProductsList(items);
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, [shopId]);

  const filteredProducts = productsList.filter(p => {
    const matchCat = selectedCat === 'all' || p.category === selectedCat;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.nameTe && p.nameTe.includes(search)) ||
      (p.nameHi && p.nameHi.includes(search)) ||
      (p.tags && p.tags.some((t: string) => t.toLowerCase().includes(search.toLowerCase())));
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#4E5B56]">
        <Link href="/" className="hover:text-[#159B65]">{language === 'TE' ? 'హోమ్' : language === 'HI' ? 'होम' : 'Home'}</Link>
        <span>›</span>
        <Link href="/shops" className="hover:text-[#159B65]">{t('shops.title')}</Link>
        <span>›</span>
        <span className="text-[#252B29] font-bold">{shop.name}</span>
      </div>

      {/* Merchant Profile Header - Stitch Screen 3 Style */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#159B65]/10 via-[#FF7A00]/5 to-transparent rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 relative rounded-2xl overflow-hidden border-2 border-[#159B65]/20 shadow-sm shrink-0">
              <Image
                src={shop.image}
                alt={shop.name}
                fill
                className="object-cover"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#159B65] text-white">
                  {t('storefront.verified_kirana')}
                </span>
                <span className="text-xs text-[#4E5B56]">{t('storefront.serving_since')}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252B29]">
                {shop.name}
              </h1>

              <p className="text-xs text-[#4E5B56] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#159B65] shrink-0" />
                <span>{shop.address}</span>
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                <span className="flex items-center gap-1 font-extrabold text-[#252B29]">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{shop.rating.toFixed(1)}</span>
                  <span className="text-gray-400 font-normal">
                    ({shop.ratingCount} {language === 'TE' ? 'సమీక్షలు' : language === 'HI' ? 'समीक्षाएं' : 'local reviews'})
                  </span>
                </span>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-1 font-semibold text-[#252B29]">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{shop.deliveryTime} {language === 'TE' ? 'డెలివరీ' : language === 'HI' ? 'डिलीवरी' : 'delivery'}</span>
                </span>
                <span className="text-gray-300">•</span>
                <span className="text-emerald-700 font-semibold">
                  {language === 'TE' 
                    ? `₹${shop.freeDeliveryAbove} పైన ఉచిత డెలివరీ` 
                    : language === 'HI'
                    ? `₹${shop.freeDeliveryAbove} से अधिक पर मुफ़्त डिलीवरी`
                    : `Free delivery above ₹${shop.freeDeliveryAbove}`}
                </span>
              </div>
            </div>
          </div>

          {/* Voice Shopping Banner & Action */}
          <div className="bg-[#EAF7F0] border border-[#159B65]/30 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shrink-0 max-w-sm">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-[#FF7A00]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#086B49]">
                {t('storefront.voice_title')}
              </span>
            </div>
            <p className="text-xs text-[#252B29] mb-3">
              {t('storefront.voice_desc')}
            </p>
            <button
              onClick={() => setIsVoiceOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>{t('storefront.voice_btn')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: Aisles Sidebar + Product Catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* AISLES SIDEBAR (Stitch Screen 3 Aisles) */}
        <aside className="lg:col-span-3 space-y-4 sticky top-24">
          <div className="bg-white p-5 rounded-3xl border border-gray-200/90 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              {t('storefront.aisles_heading')}
            </h3>

            <div className="space-y-1">
              <button
                onClick={() => setSelectedCat('all')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedCat === 'all'
                    ? 'bg-[#159B65] text-white font-bold shadow-xs'
                    : 'text-[#4E5B56] hover:bg-gray-100 hover:text-[#252B29]'
                }`}
              >
                <span>{t('storefront.all_staples')}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  selectedCat === 'all' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {allProducts.length}
                </span>
              </button>

              {CATEGORIES.map(cat => {
                const count = allProducts.filter(p => p.category === cat.name || p.category === cat.id).length;
                if (count === 0) return null;
                const isSelected = selectedCat === cat.name || selectedCat === cat.id;
                const catLabel = language === 'TE' ? cat.nameTe : language === 'HI' ? cat.nameHi : cat.name;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCat(cat.name)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#159B65] text-white font-bold shadow-xs'
                        : 'text-[#4E5B56] hover:bg-gray-100 hover:text-[#252B29]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{cat.icon}</span>
                      <span>{catLabel}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* NEIGHBOURHOOD KHATA PROMO CARD */}
          <div className="bg-gradient-to-br from-[#0F2C59] to-[#1E3A8A] text-white p-5 rounded-3xl shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#FF7A00]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">
                {t('storefront.khata_title')}
              </span>
            </div>
            <h4 className="font-extrabold text-sm leading-snug">
              {t('storefront.khata_desc')}
            </h4>
            <p className="text-[11px] text-gray-300 leading-relaxed">
              {language === 'TE' 
                ? 'మాదాపూర్ నమ్మకమైన నివాసితులు తమ భౌతిక పుస్తకాన్ని డిజిటల్ ఖాతాగా మార్చుకోవచ్చు.'
                : language === 'HI'
                ? 'माधापुर के नियमित निवासी अपनी भौतिक बही-खाते की डायरी को डिजिटल रूप से लिंक कर सकते हैं।'
                : 'Trusted regular residents of Madhapur can link their physical store notebook to the digital app.'}
            </p>
            <button
              onClick={() => alert(language === 'TE' ? `ఖాతా అభ్యర్థన ${shop.ownerName} గారికి పంపబడింది!` : language === 'HI' ? `खाता अनुरोध ${shop.ownerName} को भेजा गया!` : `Khata inquiry request sent to ${shop.ownerName}!`)}
              className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {t('storefront.khata_btn')}
            </button>
          </div>
        </aside>

        {/* PRODUCTS MAIN CATALOG */}
        <div className="lg:col-span-9 space-y-6">
          {/* Search bar inside store */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder={
                  language === 'TE' 
                    ? `${shop.name} లో వెతకండి (ఉదా: గోధుమ పిండి, నూనె, బియ్యం, పప్పు)...`
                    : language === 'HI'
                    ? `${shop.name} में खोजें (उदा: आटा, तेल, चावल, दाल)...`
                    : `Search in ${shop.name} (e.g. Atta, Oil, Rice, Dals)...`
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#F4F8F6] border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#159B65] focus:bg-white text-[#252B29]"
              />
            </div>
            <div className="text-xs text-[#4E5B56] whitespace-nowrap">
              {language === 'TE' ? (
                <><strong>{filteredProducts.length}</strong> సరుకులు అందుబాటులో ఉన్నాయి</>
              ) : language === 'HI' ? (
                <><strong>{filteredProducts.length}</strong> सामान उपलब्ध हैं</>
              ) : (
                <>Showing <strong>{filteredProducts.length}</strong> items</>
              )}
            </div>
          </div>

          {/* Product Cards Grid with Quantity Steppers */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-200 space-y-3">
              <div className="text-3xl">🛒</div>
              <h3 className="font-bold text-base text-[#252B29]">
                {language === 'TE' ? 'సరుకులు కనుగొనబడలేదు' : language === 'HI' ? 'सामान नहीं मिला' : 'No items matched your search'}
              </h3>
              <p className="text-xs text-[#4E5B56]">
                {language === 'TE' 
                  ? 'దయచేసి ఇతర పదాలతో వెతకండి లేదా అన్ని విభాగాలను చూడండి.'
                  : language === 'HI'
                  ? 'कृपया अन्य शब्दों से खोजें या सभी विभाग देखें।'
                  : 'Try searching with English, Telugu, or Hindi terms, or browse all aisles.'}
              </p>
              <button
                onClick={() => { setSearch(''); setSelectedCat('all'); }}
                className="px-4 py-2 rounded-xl bg-[#159B65] text-white text-xs font-bold cursor-pointer"
              >
                {language === 'TE' ? 'ఫిల్టర్లు తొలగించండి' : language === 'HI' ? 'फ़िल्टर हटाएं' : 'Clear Search & Filters'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProducts.map(prod => {
                const qty = getItemQuantity(prod.id);
                const primaryName = getProductName(prod);
                const secondaryName = language === 'TE' ? prod.name : prod.nameTe;

                return (
                  <div
                    key={prod.id}
                    className="bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-xs hover:border-[#159B65]/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Product Image */}
                      <div className="relative h-44 w-full bg-gray-50 border-b border-gray-100">
                        <Image
                          src={prod.image}
                          alt={prod.name}
                          fill
                          className="object-contain p-3"
                        />
                        {prod.mrp && prod.mrp > prod.price && (
                          <div className="absolute top-2.5 left-2.5 bg-emerald-700 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs">
                            {language === 'TE' ? `₹${prod.mrp - prod.price} ఆదా` : language === 'HI' ? `₹${prod.mrp - prod.price} बचत` : `Save ₹${prod.mrp - prod.price}`}
                          </div>
                        )}
                        <div className="absolute bottom-2.5 right-2.5 text-[10px] font-semibold text-gray-500 bg-white/90 px-2 py-0.5 rounded-md border border-gray-200">
                          {prod.unit}
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="p-4 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#086B49]">
                          {prod.category}
                        </span>

                        <h3 className="font-extrabold text-sm text-[#252B29] leading-tight line-clamp-2">
                          {primaryName}
                        </h3>

                        {secondaryName && (
                          <div className="text-[11px] text-gray-400 font-medium truncate">
                            {secondaryName}
                          </div>
                        )}

                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-base font-extrabold text-[#159B65]">
                            ₹{prod.price}
                          </span>
                          {prod.mrp && (
                            <span className="text-xs text-gray-400 line-through">
                              ₹{prod.mrp}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Quantity Stepper or Add Button */}
                    <div className="p-4 pt-0">
                      {qty === 0 ? (
                        <button
                          onClick={() => addItem(prod)}
                          className="w-full py-2.5 px-3 rounded-xl bg-[#159B65] hover:bg-[#086B49] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t('home.add')}</span>
                        </button>
                      ) : (
                        <div className="flex items-center justify-between bg-[#EAF7F0] border border-[#159B65]/40 rounded-xl p-1 text-xs font-bold text-[#086B49]">
                          <button
                            onClick={() => updateQuantity(prod.id, -1)}
                            className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center hover:bg-[#159B65] hover:text-white transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-bold text-xs">{qty} {t('home.in_basket')}</span>
                          <button
                            onClick={() => updateQuantity(prod.id, 1)}
                            className="w-7 h-7 rounded-lg bg-[#159B65] text-white shadow-xs flex items-center justify-center hover:bg-[#086B49] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Mini Cart Bar */}
      {itemCount > 0 && (
        <div className="fixed bottom-6 inset-x-4 sm:inset-x-auto sm:right-8 sm:w-96 z-40 bg-[#0F2C59] text-white p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-300">
              <strong>{itemCount} {t('nav.basket')}</strong> • {shop.name}
            </div>
            <div className="text-base font-extrabold text-[#FF7A00]">
              {language === 'TE' ? 'మొత్తం:' : language === 'HI' ? 'कुल:' : 'Total:'} ₹{total.toFixed(2)}
            </div>
          </div>
          <Link
            href="/cart"
            className="py-2 px-4 rounded-xl bg-[#159B65] hover:bg-[#086B49] text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <span>{language === 'TE' ? 'బుట్ట చూడండి' : language === 'HI' ? 'टोकरी देखें' : 'View Cart'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Voice Assistant Modal */}
      {isVoiceOpen && (
        <VoiceAssistantModal
          isOpen={isVoiceOpen}
          onClose={() => setIsVoiceOpen(false)}
          shopId={shop.id}
        />
      )}
    </div>
  );
}
