import { Offer } from './offer.model';

export interface Product {
  id: number;
  name: string;
  slug: string;
  brand: string;
  description: string;
  price: number;
  purchasePrice?: number;
  stock: number;
  imageUrl?: string;
  categories: string[];
  galleryImageUrls?: string[];
  videoUrl?: string;
  manuals?: ProductManual[];
  technicalManualUrl?: string;
  technicalManualTitle?: string;
  createdAt?: string;
  discountedPrice?: number;
  activeOffer?: Offer;
  averageRating?: number;
  reviewCount?: number;
  isActive?: boolean;
  isMecatronic?: boolean;
  detailLists?: ProductDetailList[];
}

export interface ProductManual {
  url: string;
  title: string;
}

export interface ProductDetailList {
  id?: number;
  title: string;
  displayType: 'GRID' | 'SPEC' | 'LIST';
  items: string[];
}

export interface Review {
  id: number;
  productId: number;
  productName?: string;
  userName: string;
  userId: number;
  userPictureUrl?: string;
  rating: number;
  comment?: string;
  createdAt: string;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface ReviewRequest {
  rating: number;
  comment?: string;
}

