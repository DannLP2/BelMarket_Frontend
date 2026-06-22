export type DashboardType = 'CLIENT' | 'ADMIN' | 'DELIVERY';

export interface User {
  id: number;
  name: string;
  email: string;
  roles: ('ADMIN' | 'CLIENT' | 'DELIVERER' | 'SUPER_ADMIN')[];
  phone?: string;
  documentType?: string;
  documentNumber?: string;
  birthDate?: string;
  gender?: string;
  createdAt?: string;
  lastActiveAt?: string;
  profilePictureUrl?: string;
  enabled: boolean;
  defaultDashboard?: DashboardType;
  location?: string;
}

export interface AuthResponse {
  id: number;
  token: string;
  refreshToken?: string;
  email: string;
  name: string;
  phone: string;
  roles: ('ADMIN' | 'CLIENT' | 'DELIVERER' | 'SUPER_ADMIN')[];
  documentType?: string;
  documentNumber?: string;
  birthDate?: string;
  gender?: string;
  profilePictureUrl?: string;
  createdAt?: string;
  lastActiveAt?: string;
  message?: string;
  needsVerification?: boolean;
  defaultDashboard?: DashboardType;
  location?: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password?: string;
  phone: string;
  roles: ('ADMIN' | 'CLIENT' | 'DELIVERER' | 'SUPER_ADMIN')[];
  documentType?: string;
  documentNumber?: string;
  birthDate?: string;
  gender?: string;
  location?: string;
}

export interface Address {
  id: number;
  title: string;
  street: string;
  city: string;
  neighborhood?: string;
  apartmentOffice?: string;
  department?: string;
  country?: string;
  reference?: string;
  receiverName?: string;
  receiverPhone?: string;
  isDefault: boolean;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
}

export interface AddressRequest {
  title: string;
  street: string;
  city: string;
  neighborhood?: string;
  apartmentOffice?: string;
  department?: string;
  country?: string;
  reference?: string;
  receiverName?: string;
  receiverPhone?: string;
  isDefault: boolean;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
  image?: string; // For base64 uploads
}
