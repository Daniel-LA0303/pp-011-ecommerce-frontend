
export interface ApiResponse<T = unknown> {
  status: number;
  path: string;
  method: string;
  message: string;
  data: T;
  error: boolean;
  timestamp: string;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  auth?: boolean;
  headers?: Record<string, string>;
  params?: QueryParams;
  fullResponse?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
  baseUrl?: string;
  credentials?: RequestCredentials;
  cache?: RequestCache;
}

export interface HttpConfig {
  baseUrl?: string;
  getToken?: () => string | null | undefined | Promise<string | null | undefined>;
  defaultHeaders?: Record<string, string>;
}


export interface LoginResponse {
    userId: string;
    username: string;
    name: string;
    email: string;
    role: string[];
    token: string;
    orgId: string | null;
}


export interface Session {
    id: string;
    username: string;
    name: string;
    email: string;
    roles: string[];
    token: string;
    orgId: string | null;
}