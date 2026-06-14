export type UserRole =
  | 'super_admin' | 'system_developer' | 'owner' | 'manager'
  | 'receptionist' | 'cashier' | 'accountant' | 'stock_manager'
  | 'waiter' | 'cook' | 'bartender' | 'cleaner' | 'laundry_staff'
  | 'security' | 'dj' | 'gym_trainer' | 'masseuse' | 'swimming_guide'
  | 'tour_guide' | 'supermarket_seller' | 'room_service' | 'client';

export interface JwtPayload {
  id: string;
  email: string;
  role: UserRole;
  hotel_id: string;
  branch_id: string;
  iat?: number;
  exp?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  search?: string;
  sort?: string;
  order?: 'ASC' | 'DESC';
}

// Augment Express Request
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      file?: Express.Multer.File;
    }
  }
}
