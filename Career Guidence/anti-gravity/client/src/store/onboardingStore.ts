import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface OnboardingState {
  step: number;
  interests: string[];
  hobbies: string[];
  quizAnswers: Record<string, string>;
  scenarioAnswers: Record<string, string>;
  marksheetUploaded: boolean;
  setStep: (step: number) => void;
  setInterests: (interests: string[], hobbies: string[]) => void;
  setQuizAnswer: (questionId: string, trait: string) => void;
  setScenarioAnswer: (questionId: string, answer: string) => void;
  setMarksheetUploaded: (v: boolean) => void;
  reset: () => void;
}

const initial = {
  step: 1,
  interests: [],
  hobbies: [],
  quizAnswers: {},
  scenarioAnswers: {},
  marksheetUploaded: false,
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initial,
      setStep: (step) => set({ step }),
      setInterests: (interests, hobbies) => set({ interests, hobbies }),
      setQuizAnswer: (questionId, trait) =>
        set((s) => ({ quizAnswers: { ...s.quizAnswers, [questionId]: trait } })),
      setScenarioAnswer: (questionId, answer) =>
        set((s) => ({ scenarioAnswers: { ...s.scenarioAnswers, [questionId]: answer } })),
      setMarksheetUploaded: (v) => set({ marksheetUploaded: v }),
      reset: () => set(initial),
    }),
    { name: 'ag-onboarding' },
  ),
);
