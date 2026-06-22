export enum NotificationCategory {
    INFO = 'INFO',
    SUCCESS = 'SUCCESS',
    WARNING = 'WARNING',
    ERROR = 'ERROR',
    SECURITY = 'SECURITY',
    ORDER = 'ORDER',
    PROMO = 'PROMO',
    IOT = 'IOT'
}

export interface AppNotification {
    id: number;
    title: string;
    description: string;
    icon: string;
    isRead: boolean;
    createdAt: string;
    category: NotificationCategory;
    link?: string;
    isAdminOnly: boolean;
    lastReadByName?: string;
    scope: string;
}
