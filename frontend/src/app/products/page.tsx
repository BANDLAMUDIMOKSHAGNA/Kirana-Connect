'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Filter, ShoppingBag, Store, Sparkles, CheckCircle2 } from 'lucide-react';
import { CATEGORIES, PRODUCTS_BY_SHOP, SHOPS } from '../../services/mockData';
import { useCart } from '../../hooks/useCart';
import { useLanguage } from '../../context/LanguageContext';

export default function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedShop, setSelectedShop] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState<string | null>(null);
  const { addToCart } = useCart();
  const { language, t, getProductName, getCategoryName } = useLanguage();

  // Combine products across shops
  const allProducts = useMemo(() => {
    const list = [];
    for (const [shopId, prods] of Object.entries(PRODUCTS_BY_SHOP)) {
      const shopInfo = SHOPS.find(s => s.id === shopId);
      for (const p of prods) {
        list.push({
          ...p,
          shopName: shopInfo?.name || 'Local Kirana',
          shopDistance: shopInfo?.distanceText || '1 km'
        });
      }
    }
    return list;
  }, []);

  const filteredProducts = useMemo(() => {
    return allProducts.filter(p => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchShop = selectedShop === 'all' || p.shopId === selectedShop;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || 
        p.name.toLowerCase().includes(q) || 
        p.nameTe?.toLowerCase().includes(q) || 
        p.tags.some(t => t.toLowerCase().includes(q));
      return matchCat && matchShop && matchSearch;
    });
  }, [allProducts, selectedCategory, selectedShop, searchQuery]);

  const handleAddToCart = (product: any) => {
    const res = addToCart(product, product.shopId, 1);
    const displayName = getProductName(product);
    if (res.success) {
      setNotification(
        language === 'TE' 
          ? `${displayName} బుట్టలో జతచేయబడింది!`
          : language === 'HI'
          ? `${displayName} टोकरी में जोड़ा गया!`
          : `Added ${product.name} to cart!`
      );
      setTimeout(() => setNotification(null), 2500);
    } else if (res.requiresClear) {
      if (confirm(`Your cart already has items from ${res.existingShopName}. Clear cart to add from this shop?`)) {
        addToCart(product, product.shopId, 1);
        setNotification(`Cart updated with ${product.name}!`);
        setTimeout(() => setNotification(null), 2500);
      }
    }
  };

  return (
    <div className="min-vh-100 bg-stone-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-1">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{t('home.hero_badge')}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
              {language === 'TE' ? 'కిరాణా సరుకుల కేటలాగ్' : language === 'HI' ? 'किराना सामान कैटलॉग' : 'Grocery Catalog'}
            </h1>
            <p className="text-stone-600 text-sm mt-1">
              {language === 'TE'
                ? 'ధృవీకరించబడిన స్థానిక కిరాణా ధరలతో ప్రామాణికమైన నిత్యావసరాలు, నూనెలు, పప్పులు చూడండి.'
                : language === 'HI'
                ? 'सत्यापित स्थानीय किराना कीमतों के साथ दालें, तेल और आवश्यक वस्तुएं ब्राउज़ करें।'
                : 'Browse authentic staples, spices, oils, and daily essentials with verified local prices.'}
            </p>
          </div>

          <Link
            href="/voice"
            className="inline-flex items-center gap-2 self-start md:self-auto bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all"
          >
            <span>🎤</span>
            <span>{t('nav.voice_cta')}</span>
          </Link>
        </div>

        {/* Notifications */}
        {notification && (
          <div className="mb-6 bg-emerald-100 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-xl flex items-center gap-2 animate-fade-in shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold text-sm">{notification}</span>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-200 mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              type="text"
              placeholder={
                language === 'TE'
                  ? 'సరుకులు వెతకండి (ఉదా: రైస్, నూనె, పంచదార, కందిపప్పు)...'
                  : language === 'HI'
                  ? 'किराना सामान खोजें (उदा: चावल, तेल, चीनी, दाल)...'
                  : 'Search products in English, Telugu or Hindi (e.g. Rice, Atta, Oil)...'
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white text-sm"
            />
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-stone-100 text-sm">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{language === 'TE' ? 'ఫిల్టర్లు:' : language === 'HI' ? 'फ़िल्टर:' : 'Filters:'}</span>
            </span>

            {/* Shop select */}
            <select
              value={selectedShop}
              onChange={(e) => setSelectedShop(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-stone-200 bg-stone-50 text-stone-700 font-medium text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            >
              <option value="all">
                {language === 'TE' ? 'అన్ని రిజిస్టర్డ్ దుకాణాలు' : language === 'HI' ? 'सभी पंजीकृत दुकानें' : 'All Registered Shops'}
              </option>
              {SHOPS.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.distanceText})</option>
              ))}
            </select>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {language === 'TE' ? 'అన్ని విభాగాలు' : language === 'HI' ? 'सभी श्रेणियां' : 'All Categories'}
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                    selectedCategory === cat.name
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{language === 'TE' ? cat.nameTe : language === 'HI' ? cat.nameHi : cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => {
            const primaryName = getProductName(product);
            const secondaryName = language === 'TE' ? product.name : product.nameTe;

            return (
              <div 
                key={`${product.shopId}-${product.id}`}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="h-48 w-full bg-stone-100 relative overflow-hidden">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 bg-emerald-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Store className="w-3 h-3 text-amber-400" />
                      <span>{product.shopName}</span>
                    </div>
                  </div>

                  <div className="p-4 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                      {product.category}
                    </span>
                    <h3 className="font-bold text-stone-900 text-sm line-clamp-1 group-hover:text-emerald-700 transition">
                      {primaryName}
                    </h3>
                    {secondaryName && (
                      <p className="text-xs text-stone-400 truncate">
                        {secondaryName}
                      </p>
                    )}
                    <p className="text-xs text-stone-500 line-clamp-2 pt-1">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <div className="flex items-baseline justify-between mb-3 pt-2 border-t border-stone-100">
                    <div>
                      <span className="text-lg font-black text-stone-900">₹{product.price}</span>
                      <span className="text-xs text-stone-500 ml-1">/ {product.unit}</span>
                    </div>
                    {product.mrp && product.mrp > product.price && (
                      <span className="text-xs text-stone-400 line-through">MRP ₹{product.mrp}</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{t('home.add')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
