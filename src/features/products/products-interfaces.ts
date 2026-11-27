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