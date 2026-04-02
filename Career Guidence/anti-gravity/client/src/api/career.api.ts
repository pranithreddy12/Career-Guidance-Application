import axiosClient from './axiosClient';
import type { ApiResponse, CareerResult, CareerSuggestion, SkillGap, DailyLife, FuturePosition } from '@/types';

export const careerApi = {
  suggest: () =>
    axiosClient.post<ApiResponse<{ careerResult: CareerResult; suggestions: CareerSuggestion[] }>>('/career/suggest'),
  getSuggestions: () =>
    axiosClient.get<ApiResponse<CareerResult>>('/career/suggestions'),
  getCareer: (id: string) =>
    axiosClient.get<ApiResponse<CareerSuggestion>>(`/career/${id}`),
  selectCareer: (id: string) =>
    axiosClient.post<ApiResponse<CareerSuggestion>>(`/career/select/${id}`),
  getSkillGap: (id: string) =>
    axiosClient.get<ApiResponse<SkillGap>>(`/career/skill-gap/${id}`),
  getDailyLife: (id: string) =>
    axiosClient.get<ApiResponse<DailyLife>>(`/career/daily-life/${id}`),
  getFuturePosition: () =>
    axiosClient.get<ApiResponse<FuturePosition>>('/career/future-position'),
};
