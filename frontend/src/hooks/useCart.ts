'use client';

import { useState, useEffect } from 'react';
import { CartState, BillBreakdown } from '../types/cart';
import { CartService } from '../services/cartService';
import { Product } from '../types/product';

export function useCart() {
  const [cart, setCart] = useState<CartState>({ shopId: null, shopName: null, items: [] });
  const [bill, setBill] = useState<BillBreakdown>({
    itemTotal: 0,
    deliveryFee: 0,
    handlingFee: 0,
    discount: 0,
    grandTotal: 0
  });

  const refreshCart = () => {
    const current = CartService.getCart();
    setCart(current);
    setBill(CartService.calculateBill());
  };

  useEffect(() => {
    refreshCart();
    const handleUpdate = () => refreshCart();
    window.addEventListener('kirana_cart_updated', handleUpdate);
    return () => window.removeEventListener('kirana_cart_updated', handleUpdate);
  }, []);

  const addToCart = (product: Product, shopId: string, quantity: number = 1) => {
    return CartService.addToCart(product, shopId, quantity);
  };

  const addItem = (product: Product, quantity: number = 1) => {
    return CartService.addToCart(product, product.shopId || 'shop-01', quantity);
  };

  const updateQuantity = (productId: string, deltaOrExact: number, isAbsolute: boolean = false) => {
    if (isAbsolute) {
      CartService.updateQuantity(productId, deltaOrExact, true);
    } else if (deltaOrExact === 1 || deltaOrExact === -1) {
      CartService.updateQuantity(productId, deltaOrExact, false);
    } else {
      const current = getItemQuantity(productId);
      const delta = deltaOrExact - current;
      CartService.updateQuantity(productId, delta, false);
    }
  };

  const removeItem = (productId: string) => {
    CartService.removeItem(productId);
  };

  const clearCart = () => {
    CartService.clearCart();
  };

  const getItemQuantity = (productId: string): number => {
    const item = cart.items.find(i => i.id === productId);
    return item ? item.quantity : 0;
  };

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const total = bill.grandTotal || bill.itemTotal || 0;

  // Aliases for compatibility
  const normalizedBill = {
    ...bill,
    subtotal: bill.itemTotal,
    platformFee: bill.handlingFee || 5,
    total: bill.grandTotal
  };

  return {
    cart,
    bill: normalizedBill,
    itemCount,
    total,
    addToCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemQuantity,
    refreshCart
  };
}
