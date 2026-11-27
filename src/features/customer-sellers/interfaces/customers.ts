
export interface CustomerOrder {
  id: string;
  date: string;
  items: number;
  total: number;
  status: "To pack" | "Delivered";
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  orders: number;
  totalSpent: number;
  lastOrder: string;
  lastOrderLabel: string;
  since: string;
  history: CustomerOrder[];
}
