import axiosClient from './axiosClient';
import type { ApiResponse, Course, CourseProgress } from '@/types';

export const courseApi = {
  recommend: () =>
    axiosClient.get<ApiResponse<Course[]>>('/courses/recommend'),
  getAll: (filters?: Record<string, string>) =>
    axiosClient.get<ApiResponse<Course[]>>('/courses', { params: filters }),
  start: (id: string) =>
    axiosClient.post<ApiResponse<CourseProgress>>(`/courses/${id}/start`),
  updateProgress: (id: string, percent: number) =>
    axiosClient.patch<ApiResponse<CourseProgress>>(`/courses/${id}/progress`, { percent }),
  getProgress: () =>
    axiosClient.get<ApiResponse<CourseProgress[]>>('/courses/progress'),
};
