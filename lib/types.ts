export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  image: string;
  featured: boolean;
  level: string;
  components: string[];
  specs: { label: string; value: string }[];
  sort_order: number;
};

export type User = {
  id: number;
  email: string;
  name: string;
  username: string;
  phone: string;
  alt_phone: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  district: string | null;
  pincode: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  user_id: number;
  user_name: string;
  user_email: string;
  phone: string;
  product_slug: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
  address: string;
  city: string;
  pincode: string;
  payment_provider: string;
  payment_status: string;
  payment_id: string | null;
  razorpay_order_id: string | null;
  status: string;
  created_at: string;
  paid_at: string | null;
};
