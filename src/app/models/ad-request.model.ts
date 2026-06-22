export interface AdRequest {
  id?: number;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string;
  websiteUrl?: string;
  logoUrl?: string;
  adImageUrl?: string;
  adTitle?: string;
  adDescription?: string;
  companyDescription?: string;
  buttonText?: string;
  redirectUrl?: string;
  placement?: 'PRODUCT_LIST' | 'PRODUCT_DETAIL' | 'CHECKOUT';
  message?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  durationMonths?: number;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}
