import React from 'react';
import Link from 'next/link';
import { Shop } from '../types/shop';
import { Star, MapPin, Clock, ArrowRight } from 'lucide-react';

interface ShopCardProps {
  shop: Shop;
}

export const ShopCard: React.FC<ShopCardProps> = ({ shop }) => {
  const isOpen = shop.status === 'Open';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group">
      {/* Media Image */}
      <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
        <img
          src={shop.image}
          alt={shop.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-full shadow-sm ${
              isOpen
                ? 'bg-emerald-500 text-white'
                : 'bg-red-500 text-white'
            }`}
          >
            ● {isOpen ? 'Open Now' : 'Closed'}
          </span>
        </div>
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm text-slate-800 text-xs font-bold px-2 py-1 rounded-md shadow flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{shop.rating.toFixed(1)}</span>
          <span className="text-slate-400 font-normal">({shop.ratingCount})</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span className="text-orange-600 font-bold bg-orange-50 px-2 py-0.5 rounded">
            {shop.badge || 'Neighbourhood Store'}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-slate-400" />
            {shop.distanceText}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition">
          {shop.name}
        </h3>

        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
          {shop.address}
        </p>

        {/* Store Delivery Meta */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-4 text-xs text-slate-600">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{shop.deliveryTime}</span>
          </div>
          <div>
            Min Order: <strong className="text-slate-900">₹{shop.minOrder}</strong>
          </div>
        </div>

        {/* View Shop CTA */}
        <Link
          href={`/shops/${shop.id}`}
          className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition"
        >
          <span>View Shop</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
