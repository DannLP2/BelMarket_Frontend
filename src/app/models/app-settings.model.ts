export interface AppSettings {
  id?: number;
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  instagramUrl?: string;
  facebookUrl?: string;
  address: string;
  freeShippingThreshold: number;
  defaultShippingCost: number;
  footerText: string;
  logoUrl?: string;
  faviconUrl?: string;
  copyrightText?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  tagline?: string;
  bgLightUrl?: string;
  bgDarkUrl?: string;
  taxEnabled?: boolean;
  taxRate?: number;

  distanceShippingEnabled?: boolean;
  storeLatitude?: number;
  storeLongitude?: number;
  baseDistanceKm?: number;
  costPerKm?: number;
  maxImageSizeMb?: number;
  maxPdfSizeMb?: number;
  chatbotEnabled?: boolean;
  storeCurrency?: string;
  storeCurrencySymbol?: string;
  smartCurrencyEnabled?: boolean;
  regionalTaxRates?: Record<string, number>;
}
