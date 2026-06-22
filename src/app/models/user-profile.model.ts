import { User } from './user.model';
import { Reservation } from './reservation.model';

export interface UserStats {
  totalOrders: number;
  totalSpent: number;
  averageOrderValue: number;
  lastOrderDate?: string;
}

export interface UserProfile {
  user: User;
  stats: UserStats;
  recentReservations: Partial<Reservation>[];
}
