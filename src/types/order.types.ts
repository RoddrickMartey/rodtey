export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type UpdateableOrderStatus =
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: string;
  product: {
    id?: string;
    name: string;
    slug: string;
    images: { url: string }[];
    vendor?: { id: string; storeName: string };
  };
}

export interface Order {
  id: string;
  total: string;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  paymentReference?: string | null;
  createdAt: string;
  updatedAt: string;
  buyer?: { id: string; name: string; email: string };
  items: OrderItem[];
}

export interface CreateOrderInput {
  items: { productId: string; quantity: number }[];
  shippingAddress: ShippingAddress;
}

export interface UpdateOrderStatusInput {
  status: "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
}
