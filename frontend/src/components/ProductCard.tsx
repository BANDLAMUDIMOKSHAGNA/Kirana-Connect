'use client';

import React from 'react';
import { Product } from '../types/product';
import { useCart } from '../hooks/useCart';
import { Plus, Minus } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cart, addToCart, updateQuantity } = useCart();
  const cartItem = cart.items.find((i) => i.id === product.id);
  const qtyInCart = cartItem ? cartItem.quantity : 0;
  const isAvailable = product.inStock && product.stock > 0;

  const handleAdd = () => {
    const res = addToCart(product, product.shopId, 1);
    if (!res.success && res.requiresClear) {
      if (
        confirm(
          `Your cart contains items from "${res.existingShopName}".\n\nKirana Connect allows ordering from one neighbourhood store at a time.\n\nClear your cart and add items from this store?`
        )
      ) {
        // Clear and add
        window.dispatchEvent(new Event('kirana_cart_updated'));
      }
    }
  };

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col transition hover:shadow-md ${!isAvailable ? 'opacity-70' : ''}`}>
      {/* Product Image */}
      <div className="relative h-40 bg-slate-100 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {product.mrp && product.mrp > product.price && (
          <span className="absolute top-2.5 left-2.5 bg-orange-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded shadow-sm">
            {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
          </span>
        )}
        <span
          className={`absolute bottom-2.5 right-2.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
            isAvailable
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {isAvailable ? `In Stock (${product.stock})` : 'Out of Stock'}
        </span>
      </div>

      {/* Product Details */}
      <div className="p-3.5 flex flex-col flex-1">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
          {product.unit}
        </span>

        <h4 className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
          {product.name}
        </h4>

        {product.nameTe && (
          <span className="text-xs text-slate-500 font-medium">
            {product.nameTe}
          </span>
        )}

        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Pricing & Cart Action */}
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-slate-900">
                ₹{product.price}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{product.mrp}
                </span>
              )}
            </div>
          </div>

          <div>
            {!isAvailable ? (
              <span className="text-xs text-slate-400 font-semibold px-2 py-1 bg-slate-100 rounded">
                Unavailable
              </span>
            ) : qtyInCart > 0 ? (
              <div className="flex items-center bg-emerald-600 text-white rounded-lg overflow-hidden shadow-sm">
                <button
                  onClick={() => updateQuantity(product.id, -1)}
                  className="px-2 py-1 hover:bg-emerald-700 transition"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-bold text-xs">{qtyInCart}</span>
                <button
                  onClick={() => updateQuantity(product.id, 1)}
                  className="px-2 py-1 hover:bg-emerald-700 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleAdd}
                className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white font-bold text-xs border border-emerald-600 px-3 py-1.5 rounded-lg transition flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
