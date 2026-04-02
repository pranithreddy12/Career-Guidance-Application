import { prisma } from '../../config/database';
import { safeCallOpenAI } from '../../services/openai.service';
import { buildScenarioEvaluationPrompt } from '../career/career.prompts';
import { normalizeQuizScores } from '../../utils/scoring';

// Default scenario evaluation fallback
const defaultScenarioResult = {
  score: 60,
  maturityLevel: 'Developing',
  feedback: 'You show great potential. Keep exploring different career paths to deepen your understanding.',
  strengths: ['Curiosity', 'Willingness to explore'],
  areasToGrow: ['Career knowledge', 'Industry awareness'],
};

export async function getOnboardingStatus(userId: string) {
  return prisma.onboarding.findUnique({ where: { userId } });
}

export async function saveInterests(userId: string, interests: string[], hobbies: string[]) {
  await prisma.profile.update({
    where: { userId },
    data: { interests, hobbies },
  });
  return prisma.onboarding.update({
    where: { userId },
    data: {
      step: 2,
      data: {
        update: { interests, hobbies },
      } as unknown as object,
    },
  });
}

export async function saveQuizAnswers(userId: string, answers: Record<string, string[]>) {
  const quizScores = normalizeQuizScores(answers);
  await prisma.profile.update({
    where: { userId },
    data: { quizAnswers: answers, quizScores },
  });
  return prisma.onboarding.update({
    where: { userId },
    data: { step: 3 },
  });
}

export async function saveScenarioAnswers(userId: string, answers: Record<string, string>) {
  const result = await safeCallOpenAI(
    buildScenarioEvaluationPrompt(answers).system,
    buildScenarioEvaluationPrompt(answers).user,
    defaultScenarioResult,
    0.5,
  );

  await prisma.profile.update({
    where: { userId },
    data: {
      scenarioAnswers: answers,
      careerMaturity: result.score,
    },
  });

  return result;
}

export async function completeOnboarding(userId: string) {
  return prisma.onboarding.update({
    where: { userId },
    data: { completed: true, step: 5, completedAt: new Date() },
  });
}
