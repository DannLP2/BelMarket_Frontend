export interface Offer {
  id?: number;
  productId: number;
  productName?: string;
  productImageUrl?: string;
  title?: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  startDate?: string;
  endDate?: string;
  minQuantity?: number;
  active?: boolean;
  originalPrice?: number;
  finalPrice?: number;
  createdAt?: string;
  unitsSold?: number;
}
