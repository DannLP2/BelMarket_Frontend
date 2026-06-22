export interface ReservationItem {
  id?: number;
  productId: number;
  productSlug?: string;
  productName?: string;
  quantity: number;
  price: number;
  purchasePrice?: number;
  priceModified?: boolean;
  originalPrice?: number;
  imageUrl?: string;
  stock?: number;
  highlightUpdate?: boolean;
  isOutOfStock?: boolean;
  relatedProducts?: any[];
  offerTitle?: string;
  discountValue?: number;
  offerInfo?: {
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    minQuantity: number;
    endDate?: string;
  };
}

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  PREPARING = 'PREPARING',
  READY_FOR_DELIVERY = 'READY_FOR_DELIVERY',
  SHIPPED = 'SHIPPED',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export type DeliveryMethod = 'DELIVERY' | 'PICKUP';

export interface Reservation {
  id?: number;
  reference?: string;
  userId?: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerProfilePictureUrl?: string;
  status: ReservationStatus;
  deliveryMethod?: DeliveryMethod;
  total: number;
  shippingCost?: number;
  shippingAddress?: string;
  latitude?: number;
  longitude?: number;
  neighborhood?: string;
  receiverName?: string;
  receiverPhone?: string;
  taxAmount?: number;
  taxRate?: number;
  delivererId?: number;
  delivererName?: string;
  createdAt?: string;
  shippedAt?: string;
  completedAt?: string;
  deliveryCode?: string;
  deliveryImageUrl?: string;
  deliveryNotes?: string;
  displayCurrency?: string;
  exchangeRate?: number;
  items: ReservationItem[];
}

export interface AdminStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalProfit: number;
  totalInvestment: number;
  totalOrders: number;
  monthlyOrders: number;
  pendingOrders: number;
  lowStockCount: number;
  totalUsers: number;
  totalProducts: number;
  revenueGrowth: number;
  
  // New Enhanced Fields
  pendingSupportTicketsCount?: number;
  securityAlertsCount?: number;
  totalStorageUsedBytes?: number;
  
  // Configuration Summary
  isTaxEnabled?: boolean;
  taxRate?: number;
  shippingDefaultCost?: number;
  freeShippingThreshold?: number;
  distanceShippingEnabled?: boolean;

  topProducts: Array<{
    name: string;
    quantity: number;
    imageUrl: string;
  }>;
  last7DaysRevenue: Array<{
    day: string;
    revenue: number;
  }>;
  yearlyMonthlyRevenue: number[];
}
