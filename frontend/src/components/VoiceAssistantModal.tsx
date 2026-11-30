'use client';

import React, { useState } from 'react';
import { useVoiceShopping } from '../hooks/useVoiceShopping';
import { useCart } from '../hooks/useCart';
import { SHOPS } from '../services/mockData';
import { Mic, X, Check, Volume2, Sparkles, ShoppingBag } from 'lucide-react';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopId?: string;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  shopId = 'shop-01'
}) => {
  const {
    session,
    setLanguage,
    startListening,
    stopListening,
    triggerSample,
    clearSession,
    processManualText
  } = useVoiceShopping(shopId);

  const { addToCart } = useCart();
  const shop = SHOPS.find(s => s.id === shopId) || SHOPS[0];
  const [manualInput, setManualInput] = useState('');

  if (!isOpen) return null;

  const handleAddToCart = () => {
    session.matchedItems.forEach(item => {
      addToCart(item.product, shopId, item.quantity);
    });
    alert(`Added ${session.matchedItems.length} voice items to your cart!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center shadow-lg">
              <Mic className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold leading-none">Kirana Voice Assistant</h3>
                <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full uppercase">
                  AI Powered
                </span>
              </div>
              <p className="text-xs text-emerald-200 mt-1">
                Store: <strong>{shop.name}</strong> • Speaks Telugu, Hindi & English
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Language Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Select Speaking Language:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setLanguage('te')}
                className={`py-2 px-3 rounded-xl font-bold text-xs border transition ${
                  session.language === 'te'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🇮🇳 తెలుగు (Telugu)
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`py-2 px-3 rounded-xl font-bold text-xs border transition ${
                  session.language === 'hi'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🇮🇳 हिन्दी (Hindi)
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`py-2 px-3 rounded-xl font-bold text-xs border transition ${
                  session.language === 'en'
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                🇬🇧 English
              </button>
            </div>
          </div>

          {/* Big Microphone Recording Trigger */}
          <div className="flex flex-col items-center justify-center py-4 border-y border-slate-100">
            <button
              onClick={session.isListening ? stopListening : startListening}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 ${
                session.isListening
                  ? 'bg-red-500 scale-110 shadow-red-200 ring-8 ring-red-100 animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-700 hover:scale-105 shadow-emerald-200'
              }`}
            >
              <Mic className="w-9 h-9" />
            </button>
            <span
              className={`text-xs font-extrabold uppercase mt-3 px-3 py-1 rounded-full ${
                session.status === 'listening'
                  ? 'bg-red-100 text-red-700 animate-pulse'
                  : session.status === 'processing'
                  ? 'bg-amber-100 text-amber-800'
                  : session.status === 'understood'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {session.status.toUpperCase()}
            </span>
            <p className="text-xs text-slate-500 mt-1">
              {session.isListening
                ? 'Listening now... speak your groceries'
                : 'Click microphone to speak or click any sample prompt below'}
            </p>
          </div>

          {/* Recognized Text Display */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Customer Speaks / Transcript:
            </label>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-800 font-medium min-h-[48px] flex items-center justify-between">
              <span>{session.transcript || 'Recognized speech will appear here...'}</span>
              {session.transcript && (
                <button
                  onClick={clearSession}
                  className="text-xs text-slate-400 hover:text-red-500 transition ml-2"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Clickable Voice Samples for Instant Testing */}
          <div className="bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl">
            <span className="text-[11px] font-bold text-amber-900 block mb-2">
              ⚡ Test Immediately with 1-Click Samples:
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => triggerSample('నాకు రెండు కిలోల బియ్యం, ఒక లీటర్ నూనె కావాలి.', 'te')}
                className="text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 text-slate-800 py-1.5 px-2.5 rounded-lg transition"
              >
                💬 Telugu: "నాకు రెండు కిలోల బియ్యం, ఒక లీటర్ నూనె కావాలి."
              </button>
              <button
                onClick={() => triggerSample('ఒక కేజీ పంచదార మరియు అర కేజీ కందిపప్పు కావాలి', 'te')}
                className="text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 text-slate-800 py-1.5 px-2.5 rounded-lg transition"
              >
                💬 Telugu: "ఒక కేజీ పంచదార మరియు అర కేజీ కందిపప్పు కావాలి"
              </button>
              <button
                onClick={() => triggerSample('मुझे दो किलो चावल और एक लीटर तेल चाहिए', 'hi')}
                className="text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 text-slate-800 py-1.5 px-2.5 rounded-lg transition"
              >
                💬 Hindi: "मुझे दो किलो चावल और एक लीटर तेल चाहिए"
              </button>
              <button
                onClick={() => triggerSample('I need 2 kg rice and 1 litre sunflower oil', 'en')}
                className="text-xs font-semibold bg-white border border-amber-300 hover:border-amber-500 text-slate-800 py-1.5 px-2.5 rounded-lg transition"
              >
                💬 English: "I need 2 kg rice and 1 litre sunflower oil"
              </button>
            </div>
          </div>

          {/* AI Understood Output & Identified Products */}
          {session.matchedItems.length > 0 && (
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>I understood your request:</span>
                </span>
                <span className="text-xs text-slate-500">Verified from store database</span>
              </div>

              <div className="space-y-2">
                {session.matchedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-emerald-100 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                        ✓
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          {item.product.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.quantity} {item.unit} @ ₹{item.product.price}/{item.product.unit}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      ₹{item.subtotal}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-emerald-200/80">
                <span className="text-sm font-bold text-slate-700">Total Calculated:</span>
                <span className="text-xl font-extrabold text-emerald-800">
                  ₹{session.totalAmount}
                </span>
              </div>

              {/* Confirmation Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart (₹{session.totalAmount})</span>
                </button>
                <button
                  onClick={clearSession}
                  className="bg-white hover:bg-slate-50 text-slate-600 font-bold text-xs py-2.5 px-3 border border-slate-200 rounded-xl transition"
                >
                  Edit Items
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
