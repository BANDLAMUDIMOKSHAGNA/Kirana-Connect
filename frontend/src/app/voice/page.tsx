'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useVoiceShopping } from '../../hooks/useVoiceShopping';
import { useCart } from '../../hooks/useCart';
import { SHOPS } from '../../services/mockData';
import { Mic, Sparkles, Check, ShoppingBag, Store, Volume2 } from 'lucide-react';

export default function VoiceShoppingPage() {
  const [selectedShopId, setSelectedShopId] = useState('shop-01');
  const shop = SHOPS.find(s => s.id === selectedShopId) || SHOPS[0];
  const { addToCart } = useCart();

  const {
    session,
    setLanguage,
    startListening,
    stopListening,
    triggerSample,
    clearSession,
    processManualText
  } = useVoiceShopping(selectedShopId);

  const [manualText, setManualText] = useState('');

  const handleAddAllToCart = () => {
    session.matchedItems.forEach(item => {
      addToCart(item.product, selectedShopId, item.quantity);
    });
    alert(`Added ${session.matchedItems.length} items to cart! Redirecting to cart.`);
    window.location.href = '/cart';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      {/* Title Header */}
      <div className="text-center space-y-3 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white p-8 rounded-3xl shadow-xl">
        <span className="text-xs font-extrabold uppercase bg-orange-500 text-white px-3 py-1 rounded-full shadow-sm">
          🎙️ AI Multilingual Voice Commerce
        </span>
        <h1 className="text-3xl sm:text-4xl font-black">
          Voice Shopping Assistant
        </h1>
        <p className="text-sm text-emerald-100 max-w-lg mx-auto">
          Order in your mother tongue! Just speak naturally: tell us what you need in Telugu, Hindi, or English.
        </p>

        {/* Selected Shop Switcher */}
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 text-xs">
          <Store className="w-4 h-4 text-emerald-300" />
          <span>Ordering from:</span>
          <select
            value={selectedShopId}
            onChange={(e) => setSelectedShopId(e.target.value)}
            className="bg-transparent text-white font-bold cursor-pointer focus:outline-none"
          >
            {SHOPS.map((s) => (
              <option key={s.id} value={s.id} className="text-slate-900">
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid: Voice Controller + AI Output */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Controller */}
        <div className="md:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          {/* 1. Language Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              1. Choose Language:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setLanguage('te')}
                className={`py-2 px-3 rounded-xl font-bold text-xs border transition ${
                  session.language === 'te'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🇮🇳 తెలుగు
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`py-2 px-3 rounded-xl font-bold text-xs border transition ${
                  session.language === 'hi'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🇮🇳 हिन्दी
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`py-2 px-3 rounded-xl font-bold text-xs border transition ${
                  session.language === 'en'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🇬🇧 English
              </button>
            </div>
          </div>

          {/* 2. Microphone Button */}
          <div className="flex flex-col items-center justify-center py-6 border-y border-slate-100">
            <button
              onClick={session.isListening ? stopListening : startListening}
              className={`w-24 h-24 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 ${
                session.isListening
                  ? 'bg-red-500 scale-110 shadow-red-200 ring-8 ring-red-100 animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-700 hover:scale-105 shadow-emerald-200'
              }`}
            >
              <Mic className="w-10 h-10" />
            </button>
            <span
              className={`text-xs font-extrabold uppercase mt-4 px-3 py-1 rounded-full ${
                session.status === 'listening'
                  ? 'bg-red-100 text-red-700 animate-pulse'
                  : session.status === 'processing'
                  ? 'bg-amber-100 text-amber-800'
                  : session.status === 'understood'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              STATUS: {session.status.toUpperCase()}
            </span>
            <p className="text-xs text-slate-500 mt-1 text-center">
              {session.isListening
                ? 'Listening... speak clearly now'
                : 'Click mic to record customer speech'}
            </p>
          </div>

          {/* 3. Recognized Transcript */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Customer Speaks / Transcript:
            </label>
            <textarea
              rows={3}
              value={session.transcript}
              onChange={(e) => setManualText(e.target.value)}
              placeholder='Spoken grocery text appears here (e.g. "నాకు రెండు కిలోల బియ్యం, ఒక లీటర్ నూనె కావాలి.")'
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {manualText && (
              <button
                onClick={() => processManualText(manualText)}
                className="mt-2 text-xs font-bold bg-emerald-600 text-white px-3 py-1.5 rounded-lg"
              >
                Parse Manual Text
              </button>
            )}
          </div>

          {/* 4. Clickable 1-Click Samples */}
          <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200/70 space-y-2">
            <span className="text-[11px] font-bold text-amber-900 block">
              ⚡ Test With Clickable Samples:
            </span>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => triggerSample('నాకు రెండు కిలోల బియ్యం, ఒక లీటర్ నూనె కావాలి.', 'te')}
                className="text-left text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 p-2 rounded-xl text-slate-800 transition shadow-2xs"
              >
                💬 Telugu: "నాకు రెండు కిలోల బియ్యం, ఒక లీటర్ నూనె కావాలి."
              </button>
              <button
                onClick={() => triggerSample('ఒక కేజీ పంచదార మరియు అర కేజీ కందిపప్పు కావాలి', 'te')}
                className="text-left text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 p-2 rounded-xl text-slate-800 transition shadow-2xs"
              >
                💬 Telugu: "ఒక కేజీ పంచదార మరియు అర కేజీ కందిపప్పు కావాలి"
              </button>
              <button
                onClick={() => triggerSample('मुझे दो किलो चावल और एक लीटर तेल चाहिए', 'hi')}
                className="text-left text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 p-2 rounded-xl text-slate-800 transition shadow-2xs"
              >
                💬 Hindi: "मुझे दो किलो चावल और एक लीटर तेल चाहिए"
              </button>
              <button
                onClick={() => triggerSample('I need 2 kg rice and 1 litre sunflower oil', 'en')}
                className="text-left text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 p-2 rounded-xl text-slate-800 transition shadow-2xs"
              >
                💬 English: "I need 2 kg rice and 1 litre sunflower oil"
              </button>
            </div>
          </div>
        </div>

        {/* Right AI Response Panel */}
        <div className="md:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>AI Extracted Response</span>
            </h3>
            <span className="text-xs text-slate-400">Gemini NLU Engine</span>
          </div>

          {session.matchedItems.length === 0 ? (
            <div className="text-center py-16 text-slate-400 space-y-2">
              <span className="text-4xl block">🤖</span>
              <p className="text-sm font-medium">Click microphone or a sample on the left.</p>
              <p className="text-xs">The AI will extract products, units & query database prices.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
                <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">
                  I understood your request:
                </p>
                <div className="space-y-2">
                  {session.matchedItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-white p-3 rounded-xl border border-emerald-100 shadow-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">
                          ✓
                        </div>
                        <div>
                          <strong className="text-sm text-slate-900 block">{item.requestedName}</strong>
                          <span className="text-xs text-slate-500">
                            {item.quantity} {item.unit} • ({item.product.name})
                          </span>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-slate-900">
                        ₹{item.subtotal}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-emerald-200 text-slate-900">
                  <span className="text-sm font-bold">Total:</span>
                  <span className="text-2xl font-black text-emerald-700">
                    ₹{session.totalAmount}
                  </span>
                </div>
              </div>

              {/* Action Confirmation Buttons (Page 4 requirement) */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddAllToCart}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>[Add to Cart]</span>
                </button>
                <button
                  onClick={clearSession}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 px-4 rounded-xl transition"
                >
                  [Edit Items]
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
