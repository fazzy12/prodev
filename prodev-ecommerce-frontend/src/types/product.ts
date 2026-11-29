export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string; // DRF DecimalField serializes as string
  stock_quantity: number;
  is_in_stock: boolean;
  image_url: string | null;
  category: string;
  category_name: string;
  category_slug: string;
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