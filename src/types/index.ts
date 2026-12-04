import type {
  Role,
  OrderStatus,
  DeliveryType,
  PaymentMethod,
  PaymentStatus,
  DiscountType,
  PromotionType,
  PromotionTheme,
  Permission,
} from "@prisma/client";

export type { Role, OrderStatus, DeliveryType, PaymentMethod, PaymentStatus, DiscountType, PromotionType, PromotionTheme, Permission };

export interface CartItem {
  productId: string;
  nameUz: string;
  nameRu: string;
  imageUrl: string | null;
  price: number;
  quantity: number;
}

export interface BranchWithDistance {
  id: string;
  nameUz: string;
  nameRu: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  deliveryRadiusKm: number;
  openTime: string;
  closeTime: string;
  isActive: boolean;
  distanceKm?: number;
}
