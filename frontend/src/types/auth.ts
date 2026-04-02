// User types
export enum UserRole {
  CITIZEN = 'citizen',
  RESPONDER = 'responder',
  ADMIN = 'admin',
}

export interface User {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  role: UserRole;
  address?: string;
  emergencyContact?: string;
  avatar?: string;
  createdAt: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
  token_type: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  phone: string;
  password: string;
  role?: string;
  department?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
