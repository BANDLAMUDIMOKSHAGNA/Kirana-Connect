export interface Product {
  id: string;
  shopId: string;
  name: string;
  nameTe?: string;
  nameHi?: string;
  category: string;
  price: number;
  mrp?: number;
  unit: string;
  stock: number;
  inStock: boolean;
  image: string;
  description: string;
  tags: string[];
}

export interface Category {
  id: string;
  name: string;
  nameTe: string;
  nameHi: string;
  icon: string;
  color: string;
  description: string;
}
