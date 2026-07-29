export interface SigninRequest {
  email: string;
  password: string;
}

export interface SigninResponse {
  user: Record<string, unknown>;
  accessToken: string;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}
