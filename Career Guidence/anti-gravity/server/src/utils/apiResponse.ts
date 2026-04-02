export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  error: string | null;
  message: string;
}

export function successResponse<T>(data: T, message = 'Success'): ApiResponse<T> {
  return { success: true, data, error: null, message };
}

export function errorResponse(error: string, message = 'An error occurred'): ApiResponse<null> {
  return { success: false, data: null, error, message };
}
