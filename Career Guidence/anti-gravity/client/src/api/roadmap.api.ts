import axiosClient from './axiosClient';
import type { ApiResponse, Roadmap } from '@/types';

export const roadmapApi = {
  generate: (careerGoal: string) =>
    axiosClient.post<ApiResponse<Roadmap>>('/roadmap/generate', { careerGoal }),
  get: () =>
    axiosClient.get<ApiResponse<Roadmap>>('/roadmap'),
  updateWeekStatus: (weekNum: number, status: string) =>
    axiosClient.patch<ApiResponse<Roadmap>>(`/roadmap/week/${weekNum}/status`, { status }),
  updateDayComplete: (dayNum: number, completed: boolean) =>
    axiosClient.patch<ApiResponse<Roadmap>>(`/roadmap/day/${dayNum}/complete`, { completed }),
};
