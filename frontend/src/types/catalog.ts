export interface Category {
  id: string;
  name: string;
  name_te: string;
  name_hi: string;
  icon: string;
  description?: string;
  product_count?: number;
}

export interface Brand {
  id: string;
  name: string;
  description?: string;
  product_count?: number;
}

export interface ProductVariant {
  id: string;
  master_product_id: string;
  variant_name: string;
  quantity: number;
  unit: string;
  package_type: string;
  mrp: number;
  default_price: number;
  sku?: string;
  barcode?: string;
}

export interface MasterProduct {
  id: string;
  name: string;
  english_name: string;
  category_id: string;
  category: string;
  subcategory: string;
  brand_id: string;
  brand: string;
  description: string;
  image_url: string;
  name_te?: string;
  name_hi?: string;
  search_aliases: string[];
  status: 'active' | 'draft' | 'archived';
  barcode?: string;
  variants: ProductVariant[];
  created_at: string;
  updated_at: string;
}

export interface ShopInventoryItem {
  id: string;
  shop_id: string;
  master_product_id: string;
  variant_id: string;
  product_name: string;
  name?: string; // legacy support
  english_name?: string;
  name_te?: string;
  name_hi?: string;
  category: string;
  subcategory?: string;
  brand: string;
  variant_name: string;
  unit: string;
  quantity: number;
  package_type?: string;
  price: number;
  mrp: number;
  stock_quantity: number;
  is_available: boolean;
  discount_percent: number;
  image_url: string;
  search_aliases?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CustomProductRequest {
  id: string;
  shop_id: string;
  shop_name?: string;
  product_name: string;
  category: string;
  subcategory?: string;
  brand?: string;
  unit: string;
  suggested_price: number;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
}

export interface BulkImportRowPreview {
  row_number: number;
  product_name: string;
  category: string;
  brand: string;
  variant_name: string;
  quantity: number;
  unit: string;
  is_valid: boolean;
  is_duplicate: boolean;
  errors: string[];
}

export interface BulkImportSummary {
  total_rows: number;
  valid_rows: number;
  invalid_rows: number;
  duplicate_rows: number;
  preview: BulkImportRowPreview[];
}
