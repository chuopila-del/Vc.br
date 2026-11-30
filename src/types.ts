export interface Variation {
  id: '60' | '120';
  label: string;
  shortLabel: string;
  price: number;
  originalPrice: number;
  pixPrice: number;
  stock: number;
  image: string;
  galleryIndex: number;
}

export interface GallerySlide {
  id: number;
  url: string;
  alt: string;
  fit: 'contain' | 'cover';
  isVideo?: boolean;
  caption?: string;
}

export interface ReviewMedia {
  url: string;
  type: 'image' | 'video';
  duration?: string;
}

export interface Review {
  id: string;
  author: string;
  avatar?: string;
  initial?: string;
  avatarColor?: string;
  rating: number;
  variation: '60 Cápsulas' | '120 Cápsulas (Com desconto)';
  fields?: { label: string; value: string }[];
  comment?: string;
  media: ReviewMedia[];
  date: string;
  helpfulCount: number;
  sellerReply?: string;
  tags: string[];
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  cep: string;
  stateCity: string;
  neighborhood: string;
  street: string;
  number: string;
  noNumber: boolean;
  complement: string;
  reference: string;
  saveAs: 'Residencial' | 'Comercial';
  isDefault: boolean;
  deliveryHours?: string;
}

export interface CreditCard {
  id: string;
  brand: 'VISA' | 'Mastercard' | 'AMEX' | 'Elo' | 'Discover';
  cardNumber?: string;
  last4: string;
  holderName: string;
  expiry: string;
  cvv?: string;
  cpf: string;
  billingCep: string;
  billingState: string;
  billingCity: string;
  billingStreet: string;
  billingNumber: string;
  billingComplement: string;
}

export interface CartItem {
  variationId: '60' | '120';
  quantity: number;
  selected: boolean;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'shipping' | 'discount';
  amount: number;
  minSpend: number;
  scope: 'store' | 'platform';
}

export type AppView =
  | 'pdp'
  | 'reviews'
  | 'cart'
  | 'checkout'
  | 'address_list'
  | 'new_address'
  | 'add_card'
  | 'order_success';
