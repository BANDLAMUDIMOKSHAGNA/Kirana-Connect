export type OrderStatus =
  | 'Order Placed'
  | 'Shop Accepted'
  | 'Preparing Order'
  | 'Packed / Ready'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Rejected'
  | 'Cancelled';

export interface OrderItem {
  id?: string;
  product_id?: string;
  name?: string;
  product_name?: string;
  quantity: number;
  unit?: string;
  price?: number;
  unit_price?: number;
  subtotal?: number;
}

export interface Order {
  id: string;
  shopId?: string;
  shop_id?: string;
  shopName?: string;
  shop_name?: string;
  customerName?: string;
  customer_name?: string;
  customerPhone?: string;
  customer_phone?: string;
  address?: string;
  deliveryAddress?: string;
  delivery_address?: string;
  items: OrderItem[];
  itemTotal?: number;
  subtotal?: number;
  deliveryFee?: number;
  delivery_fee?: number;
  handlingFee?: number;
  platformFee?: number;
  platform_fee?: number;
  discount?: number;
  totalAmount?: number;
  total?: number;
  paymentMethod?: string;
  payment_method?: string;
  paymentStatus?: 'Pending' | 'Paid';
  status: OrderStatus | string;
  riderName?: string;
  riderPhone?: string;
  orderTime?: string;
  createdAt?: string;
  estimatedDelivery?: string;
  notes?: string;
}
