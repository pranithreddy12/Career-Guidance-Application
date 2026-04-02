import axiosClient from './axiosClient';
import type { ApiResponse, Profile, DashboardData } from '@/types';

export const studentApi = {
  getProfile: () =>
    axiosClient.get<ApiResponse<Profile>>('/student/profile'),
  updateProfile: (data: Partial<Profile>) =>
    axiosClient.patch<ApiResponse<Profile>>('/student/profile', data),
  getDashboard: () =>
    axiosClient.get<ApiResponse<DashboardData>>('/student/dashboard'),
};

export const storiesApi = {
  getStories: () =>
    axiosClient.get<ApiResponse<import('@/types').PeerStory[]>>('/stories'),
};

export const onboardingApi = {
  getStatus: () =>
    axiosClient.get('/onboarding/status'),
  saveInterests: (interests: string[], hobbies: string[]) =>
    axiosClient.post('/onboarding/interests', { interests, hobbies }),
  saveQuiz: (answers: Record<string, string[]>) =>
    axiosClient.post('/onboarding/quiz', { answers }),
  saveScenario: (answers: Record<string, string>) =>
    axiosClient.post('/onboarding/scenario', { answers }),
  complete: () =>
    axiosClient.post('/onboarding/complete'),
};

export const uploadApi = {
  uploadMarksheet: (file: File, onProgress?: (p: number) => void) => {
    const form = new FormData();
    form.append('file', file);
    return axiosClient.post<ApiResponse<{ fileUrl: string; ocrData: unknown }>>('/upload/marksheet', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
      },
    });
  },
  getMarksheetResult: () =>
    axiosClient.get('/upload/marksheet/result'),
};

export const exportApi = {
  downloadPdf: () =>
    axiosClient.get('/export/pdf', { responseType: 'blob' }),
};
