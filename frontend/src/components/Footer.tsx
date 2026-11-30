import React from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-900 mt-20">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <img
              src="/images/kirana-logo-clean.png"
              alt="Kirana Connect Official Logo"
              className="h-12 w-auto object-contain bg-white rounded-xl p-1 shadow-xs"
            />
          </div>
          <p className="text-sm text-slate-400 mb-4 leading-relaxed">
            Empowering independent Kirana stores in your town with modern digital commerce and multilingual voice ordering in Telugu, Hindi & English.
          </p>
          <div className="text-xs text-emerald-400 space-y-1">
            <p>✓ Verified neighbourhood grocers</p>
            <p>✓ Fair local prices set by storekeepers</p>
            <p>✓ Same-day door delivery</p>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Customer Links</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/" className="hover:text-white transition">Home</Link></li>
            <li><Link href="/shops" className="hover:text-white transition">Browse Nearby Shops</Link></li>
            <li><Link href="/voice" className="hover:text-white transition">Voice Shopping (వాయిస్ ఆర్డర్)</Link></li>
            <li><Link href="/cart" className="hover:text-white transition">Shopping Cart</Link></li>
            <li><Link href="/orders/KC-1001" className="hover:text-white transition">Live Order Tracking</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Portals</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/shopkeeper" className="hover:text-white transition">Shopkeeper Portal</Link></li>
            <li><Link href="/admin" className="hover:text-white transition">Platform Admin Dashboard</Link></li>
            <li>
              <a 
                href={process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '')}/docs` : 'http://127.0.0.1:8000/docs'} 
                target="_blank" 
                rel="noreferrer" 
                className="text-emerald-400 hover:text-emerald-300"
              >
                FastAPI Swagger Docs &rarr;
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Support & Helpline</h4>
          <p className="text-xs text-slate-400 mb-2">Available across Guntur, Vijayawada, and Hyderabad</p>
          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs">
            <p className="font-bold text-yellow-400 mb-1">📞 Toll Free: 1800-KIRANA</p>
            <p className="text-slate-400">WhatsApp: +91 98480 11223</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 border-t border-slate-900 text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p>© 2026 Kirana Connect. Built with Next.js, FastAPI & Gemini AI.</p>
        <p>Supports English, తెలుగు (Telugu) & हिन्दी (Hindi)</p>
      </div>
    </footer>
  );
};
