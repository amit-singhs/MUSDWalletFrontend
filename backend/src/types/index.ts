import { Request } from 'express';

// ==================== User Types ====================

export interface User {
  id: string;
  email: string;
  phone?: string;
  password_hash: string;
  display_name?: string;
  dollar_name?: string;
  app_mode: 'wallet' | 'pos';
  display_mode: 'beginner' | 'advanced';
  is_verified: boolean;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface UserProfile {
  user_id: string;
  country_code?: string;
  remittance_receive_frequency?: string;
  current_receive_method?: string;
  onboarding_stage1_complete: boolean;
  onboarding_stage1_data?: OnboardingStage1Data;
  avatar_url?: string;
  bio?: string;
  preferred_language: string;
  timezone?: string;
  created_at: Date;
  updated_at: Date;
}

export interface OnboardingStage1Data {
  receive_frequency?: string;
  current_method?: string;
  fee_awareness?: boolean;
  phone_number?: string;
  country_code?: string;
  dollar_name?: string;
}

// ==================== Wallet Types ====================

export interface Wallet {
  id: string;
  user_id: string;
  wallet_address: string;
  wallet_type: 'main' | 'collection_box';
  balance: string;
  encrypted_seed?: string;
  derivation_path?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Transaction {
  id: string;
  user_id: string;
  wallet_id: string;
  transaction_hash: string;
  type: 'send' | 'receive' | 'payment' | 'refund' | 'stake' | 'unstake' | 'yield_claim';
  status: 'pending' | 'confirmed' | 'failed';
  amount: string;
  fee: string;
  from_address: string;
  to_address: string;
  block_height?: number;
  confirmations: number;
  metadata?: TransactionMetadata;
  created_at: Date;
  confirmed_at?: Date;
}

export interface TransactionMetadata {
  merchant_name?: string;
  description?: string;
  receipt_nft_id?: string;
  refund_request_id?: string;
  stake_pool_id?: string;
}

// ==================== Family/Contacts Types ====================

export interface FamilyContact {
  id: string;
  user_id: string;
  name: string;
  relationship: string;
  email?: string;
  phone?: string;
  country_code?: string;
  send_method?: string;
  wallet_address?: string;
  avatar_url?: string;
  notes?: string;
  is_favorite: boolean;
  created_at: Date;
  updated_at: Date;
}

// ==================== Settings Types ====================

export interface UserSettings {
  user_id: string;
  theme: 'light' | 'dark' | 'system' | 'bluedolla';
  notifications_enabled: boolean;
  push_notifications: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
  biometric_enabled: boolean;
  pin_enabled: boolean;
  two_factor_enabled: boolean;
  language: string;
  currency_display: 'USD' | 'BCH';
  created_at: Date;
  updated_at: Date;
}

// ==================== Merchant/POS Types ====================

export interface Merchant {
  id: string;
  user_id: string;
  business_name: string;
  business_type?: string;
  tax_id?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  phone?: string;
  email?: string;
  website?: string;
  logo_url?: string;
  is_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface StaffBadge {
  id: string;
  merchant_id: string;
  user_id: string;
  badge_type: 'employee' | 'manager' | 'owner';
  refund_limit: string;
  velocity_cooldown_blocks: number;
  nft_token_id?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// ==================== Refund Types ====================

export interface RefundRequest {
  id: string;
  transaction_id: string;
  user_id: string;
  merchant_id: string;
  amount: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  type: 'async' | 'sync';
  approved_by?: string;
  approved_at?: Date;
  completed_at?: Date;
  metadata?: any;
  created_at: Date;
  updated_at: Date;
}

// ==================== Auth Types ====================

export interface AuthRequest extends Request {
  user?: User;
  userId?: string;
}

export interface TokenPayload {
  userId: string;
  email: string;
  appMode: 'wallet' | 'pos';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  phone?: string;
  display_name?: string;
  dollar_name?: string;
}

// ==================== API Response Types ====================

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==================== Query Types ====================

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
}

export interface TransactionQueryParams extends QueryParams {
  type?: Transaction['type'];
  status?: Transaction['status'];
  from_date?: string;
  to_date?: string;
}
