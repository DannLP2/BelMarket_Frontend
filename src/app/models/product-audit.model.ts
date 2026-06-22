export interface ProductAudit {
  id: number;
  name: string;
  brandName?: string;
  categoryName?: string;
  mainImageUrl?: string;
  
  // Inventory & Pricing
  stock: number;
  purchasePrice: number;
  currentPrice: number;
  marginPercentage: number;
  
  // Sales Analytics
  totalUnitsSold: number;
  totalRevenue: number;
  totalProfit: number;
  
  // Status
  hasActiveOffer: boolean;
  activeOfferDiscount?: number;
  activeOfferType?: 'PERCENTAGE' | 'FIXED_AMOUNT';
  createdAt: string;
}
