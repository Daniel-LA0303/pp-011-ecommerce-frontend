import { ApiResponse } from "../interfaces/shared.interfaces";

export class ApiError<T = unknown> extends Error {
  readonly status: number;
  readonly response: ApiResponse<T> | null;

  constructor(message: string, status: number, response: ApiResponse<T> | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.response = response;
  }
}