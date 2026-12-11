export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  product_count?: number;
  created_at?: string;
}

export interface OptionChoice {
  label: string;
  price: number;
}

export interface ProductOptionGroup {
  name: string;
  replaces_base_price?: boolean;
  choices: OptionChoice[];
}

export interface ProductCustomizationOptions {
  option_groups?: ProductOptionGroup[];
  processing_note?: string;
  gallery_images?: string[];
  video_url?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string; // DRF DecimalField serializes as string
  stock_quantity: number;
  weight_grams?: number;
  customization_options?: ProductCustomizationOptions;
  is_in_stock: boolean;
  image_url: string | null;
  category: string;
  category_name: string;
  category_slug: string;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ProductFilters {
  category: string;
  min_price: string;
  max_price: string;
  in_stock: boolean;
  search: string;
  ordering: string;
}

export type ViewMode = 'pagination' | 'infinite';