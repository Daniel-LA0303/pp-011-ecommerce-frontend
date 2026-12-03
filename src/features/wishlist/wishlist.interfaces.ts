export enum InventoryStatusEnum {
  IN_STOCK = "IN_STOCK",
  LOW_STOCK = "LOW_STOCK",
  OUT_OF_STOCK = "OUT_OF_STOCK"
}

export enum ProductStatusEnum {
  DRAFT = "DRAFT",
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ARCHIVED = "ARCHIVED"
}

export interface WishListItemResponse {
  productId: string;
  name: string;
  price: number;
  description: string;
  image: string;
  sku: string;
  inventoryStatus: InventoryStatusEnum;
  status: ProductStatusEnum;
  averageRating: number;
  totalReviews: number;
  isPromo: boolean;
  discountPercentage: number;
  promoEndsAt: string | null;
  specifications: null;
  createdAt: string;
  updatedAt: string;
}