import axiosClient from './axiosClient';
import type { AuthResponse, ApiResponse, User } from '@/types';

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    axiosClient.post<ApiResponse<AuthResponse>>('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    axiosClient.post<ApiResponse<AuthResponse>>('/auth/login', data),
  logout: (refreshToken: string) =>
    axiosClient.post('/auth/logout', { refreshToken }),
  refresh: (refreshToken: string) =>
    axiosClient.post<ApiResponse<{ accessToken: string; refreshToken: string }>>('/auth/refresh', { refreshToken }),
  me: () =>
    axiosClient.get<ApiResponse<User>>('/auth/me'),
};
