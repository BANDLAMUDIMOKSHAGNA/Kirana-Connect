export interface CartItem {
  id: string;
  name: string;
  nameTe?: string;
  price: number;
  unit: string;
  quantity: number;
  image: string;
  shopId: string;
}

export interface CartState {
  shopId: string | null;
  shopName: string | null;
  items: CartItem[];
}

export interface BillBreakdown {
  itemTotal: number;
  deliveryFee: number;
  handlingFee: number;
  discount: number;
  grandTotal: number;
}
