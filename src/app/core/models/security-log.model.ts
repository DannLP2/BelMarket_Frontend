export enum SecurityAction {
    LOGIN_SUCCESS = 'LOGIN_SUCCESS',
    LOGIN_FAILED = 'LOGIN_FAILED',
    REGISTER_SUCCESS = 'REGISTER_SUCCESS',
    RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
    UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
    VERIFY_FAILED = 'VERIFY_FAILED',
    PASSWORD_RESET_REQUEST = 'PASSWORD_RESET_REQUEST',
    PASSWORD_RESET_SUCCESS = 'PASSWORD_RESET_SUCCESS',
    USER_DEACTIVATED = 'USER_DEACTIVATED',
    USER_ACTIVATED = 'USER_ACTIVATED',
    ROLE_CHANGED = 'ROLE_CHANGED',
    SETTING_CHANGED = 'SETTING_CHANGED',
    LOGOUT = 'LOGOUT',
    PRODUCT_CREATED = 'PRODUCT_CREATED',
    PRODUCT_UPDATED = 'PRODUCT_UPDATED',
    PRODUCT_DELETED = 'PRODUCT_DELETED',
    PRODUCT_STOCK_ADJUSTED = 'PRODUCT_STOCK_ADJUSTED',
    RESERVATION_STATUS_CHANGED = 'RESERVATION_STATUS_CHANGED',
    RESERVATION_CANCELLED = 'RESERVATION_CANCELLED',
    USER_ROLES_UPDATED = 'USER_ROLES_UPDATED',
    USER_STATUS_TOGGLED = 'USER_STATUS_TOGGLED',
    BANNER_CREATED = 'BANNER_CREATED',
    BANNER_DELETED = 'BANNER_DELETED',
    REVIEW_APPROVED = 'REVIEW_APPROVED',
    REVIEW_REJECTED = 'REVIEW_REJECTED',
    REVIEW_DELETED = 'REVIEW_DELETED',
    SETTING_UPDATED = 'SETTING_UPDATED'
}

export interface SecurityLog {
    id: number;
    ipAddress: string;
    email: string;
    action: SecurityAction;
    details: string;
    userAgent: string;
    timestamp: string;
}

export interface SecurityStats {
    totalLogs: number;
    logsLastHour: number;
    topSuspiciousIPs: { ip: string; count: number }[];
}

export interface DelivererAudit {
    id: number;
    name: string;
    email: string;
    profilePictureUrl: string;
    totalAssigned: number;
    totalCompleted: number;
    totalCancelled: number;
    successRate: number;
    lastDeliveryPhoto: string;
}

export interface UserAudit {
    id: number;
    name: string;
    email: string;
    profilePictureUrl: string;
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalSpent: number;
    successRate: number;
    lastOrderDate: string;
    lastActiveAt: string;
    createdAt: string;
}

export interface ProductAudit {
    id: number;
    name: string;
    brandName: string;
    categoryName?: string;
    mainImageUrl?: string;
    stock: number;
    purchasePrice: number;
    currentPrice: number;
    marginPercentage: number;
    totalUnitsSold: number;
    totalRevenue: number;
    totalProfit: number;
    hasActiveOffer?: boolean;
    activeOfferDiscount?: number;
    activeOfferType?: string;
    createdAt: string;
}
