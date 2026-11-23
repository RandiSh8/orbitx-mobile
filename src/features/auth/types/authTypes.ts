export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export type AuthStatus = 'idle' | 'authenticated' | 'unauthenticated';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  address: string;
  email: string;
  dateOfBirth: Date;
  password: string;
}

export interface RegisterResult {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
}

export interface DummyJsonUserSummary {
  id: number;
  email: string;
  username: string;
}

export interface AuthState {
  user: AuthUser | null;
  status: AuthStatus;
  loading: boolean;
  registerLoading: boolean;
  error: string | null;
  registrationNotice: string | null;
  isRestoringSession: boolean;
}

