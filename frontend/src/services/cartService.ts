import { CartState, CartItem, BillBreakdown } from '../types/cart';
import { Product } from '../types/product';
import { SHOPS } from './mockData';

const CART_STORAGE_KEY = 'kirana_connect_cart_v2';

export class CartService {
  private static getInitialState(): CartState {
    if (typeof window === 'undefined') {
      return { shopId: null, shopName: null, items: [] };
    }
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : { shopId: null, shopName: null, items: [] };
    } catch {
      return { shopId: null, shopName: null, items: [] };
    }
  }

  public static getCart(): CartState {
    return this.getInitialState();
  }

  public static saveCart(cart: CartState): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      window.dispatchEvent(new Event('kirana_cart_updated'));
    }
  }

  public static addToCart(product: Product, shopId: string, quantity: number = 1): { success: boolean; requiresClear?: boolean; existingShopName?: string } {
    const cart = this.getCart();
    const shop = SHOPS.find(s => s.id === shopId);
    const shopName = shop?.name || 'Local Store';

    // Single shop rule check
    if (cart.shopId && cart.shopId !== shopId && cart.items.length > 0) {
      return { success: false, requiresClear: true, existingShopName: cart.shopName || 'Another Shop' };
    }

    cart.shopId = shopId;
    cart.shopName = shopName;

    const existingIndex = cart.items.findIndex(item => item.id === product.id);
    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += quantity;
    } else {
      cart.items.push({
        id: product.id,
        name: product.name,
        nameTe: product.nameTe,
        price: product.price,
        unit: product.unit,
        quantity: quantity,
        image: product.image,
        shopId: shopId
      });
    }

    this.saveCart(cart);
    return { success: true };
  }

  public static updateQuantity(productId: string, delta: number, isAbsolute: boolean = false): void {
    const cart = this.getCart();
    const lower = productId.toLowerCase().trim();
    let idx = cart.items.findIndex(i => i.id === productId);
    if (idx === -1) {
      idx = cart.items.findIndex(i => i.name.toLowerCase().includes(lower) || lower.includes(i.name.toLowerCase()));
    }
    if (idx === -1 && cart.items.length > 0) {
      idx = 0; // Default to first item if ambiguous
    }
    if (idx === -1) return;

    if (isAbsolute) {
      cart.items[idx].quantity = delta;
    } else {
      cart.items[idx].quantity += delta;
    }

    if (cart.items[idx].quantity <= 0) {
      cart.items.splice(idx, 1);
    }

    if (cart.items.length === 0) {
      cart.shopId = null;
      cart.shopName = null;
    }

    this.saveCart(cart);
  }

  public static removeItem(productId: string): void {
    const cart = this.getCart();
    const lower = (productId || '').toLowerCase().trim();

    if (lower === 'last_item' || lower === '__last__' || lower === 'last item' || lower === 'selected product' || lower === 'this product') {
      if (cart.items.length > 0) {
        cart.items.pop();
      }
    } else {
      const matchIdx = cart.items.findIndex(i => 
        i.id === productId || 
        i.name.toLowerCase() === lower || 
        i.name.toLowerCase().includes(lower) || 
        lower.includes(i.name.toLowerCase())
      );
      if (matchIdx !== -1) {
        cart.items.splice(matchIdx, 1);
      } else {
        cart.items = cart.items.filter(i => i.id !== productId);
      }
    }

    if (cart.items.length === 0) {
      cart.shopId = null;
      cart.shopName = null;
    }
    this.saveCart(cart);
  }

  public static clearCart(): void {
    this.saveCart({ shopId: null, shopName: null, items: [] });
  }

  public static calculateBill(): BillBreakdown {
    const cart = this.getCart();
    const itemTotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shop = cart.shopId ? SHOPS.find(s => s.id === cart.shopId) : null;
    const deliveryFee = itemTotal > 0 && shop ? (itemTotal >= shop.freeDeliveryAbove ? 0 : shop.deliveryFee) : 0;
    const handlingFee = itemTotal > 0 ? 5 : 0;
    const grandTotal = itemTotal + deliveryFee + handlingFee;

    return {
      itemTotal,
      deliveryFee,
      handlingFee,
      discount: 0,
      grandTotal
    };
  }
}
