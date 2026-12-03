interface Product {
  productId: string;
  name: string;
  description: string;
  price: number;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number;
  discountedPrice: number;
  promoEndsAt: string | null;
  isNew: boolean;
  image: string | null;
  sku: string;
  inventoryStatus: boolean; // true = in stock
  createdAt: string;
  quantity: number; // available stock
  categories: string[];
}

interface Category {
  name: string;
  count: number;
  icon: "watch" | "speaker" | "bag" | "lamp" | "pen";
}



export type InventoryStatus =
  | "IN_STOCK"
  | "LOW_STOCK"
  | "OUT_OF_STOCK";

export interface SellerProductResponse {
  productId: string;
  name: string;
  price: number;
  description: string;
  image: string;
  addBy: string;
  sku: string;
  inventoryStatus: InventoryStatus;
  createdAt: string;
}

export interface SellerProductsPageResponse {
  content: SellerProductResponse[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface ProductApiResponse {
  status: number;
  path: string;
  method: string;
  message: string;
  data: SellerProductsPageResponse;
  error: boolean;
  timestamp: string;
}
