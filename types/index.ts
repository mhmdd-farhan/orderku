export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  business?: Business | null;
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  address: string;
  whatsapp: string;
  logoUrl: string | null;
  subscription?: Subscription | null;
  products?: Product[];
  orders?: Order[];
  paymentMethods?: PaymentMethod[];
}

export interface Subscription {
  id: string;
  plan: string;
  status: string;
  startDate: string;
  endDate: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  available: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  address: string;
  deliveryOption: string;
  paymentMethod: string;
  status: string;
  totalPrice: number;
  notes: string | null;
  paymentProofUrl: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  subtotal: number;
  product: Product;
}

export interface PaymentMethod {
  id: string;
  type: string;
  bankName: string | null;
  accountNumber: string | null;
  accountHolder: string | null;
  qrisImageUrl: string | null;
  isActive: boolean;
}
