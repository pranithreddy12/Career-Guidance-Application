import { prisma } from '../../config/database';
import { safeCallOpenAI } from '../../services/openai.service';
import { buildRoadmapPrompt, StudentProfile } from '../career/career.prompts';
import { AppError } from '../../middleware/error.middleware';

const fallbackRoadmap = {
  weeks: Array.from({ length: 14 }, (_, i) => ({
    weekNumber: i + 1,
    theme: `Week ${i + 1}: ${['Foundation', 'Core Skills', 'Practice', 'Projects', 'Advanced', 'Portfolio', 'Interview Prep'][i % 7]}`,
    goals: ['Complete learning module', 'Practice exercises'],
    resources: ['YouTube tutorials', 'NPTEL courses', 'FreeCodeCamp'],
    milestoneCheck: `Demonstrate understanding of week ${i + 1} topics`,
  })),
  milestones: [
    { day: 30, title: 'Foundation Complete', description: 'Core concepts learned and practiced' },
    { day: 60, title: 'Project Built', description: 'First real project completed' },
    { day: 90, title: 'Job-Ready', description: 'Portfolio ready for applications' },
  ],
  days: Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    focus: `Day ${i + 1} Focus`,
    task: 'Complete daily learning goal',
    duration: '45 minutes',
    resource: 'Course material or tutorial',
    type: ['learn', 'practice', 'explore', 'reflect'][i % 4] as 'learn' | 'practice' | 'explore' | 'reflect',
  })),
};

export async function generateRoadmap(userId: string, careerGoal: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) throw new AppError('Profile not found', 404);

  const studentProfile: StudentProfile = {
    interests: profile.interests,
    hobbies: profile.hobbies,
    traits: (profile.quizScores as Record<string, number>) ?? {},
    subjects: {},
    grade: profile.grade ?? 'Class 12',
  };

  const skillGapData = { missingSkills: [], hasSkills: [] };
  const prompt = buildRoadmapPrompt(careerGoal, skillGapData, studentProfile);

  const result = await safeCallOpenAI(prompt.system, prompt.user, fallbackRoadmap, 0.7);

  const roadmap = await prisma.roadmap.upsert({
    where: { id: (await prisma.roadmap.findFirst({ where: { userId } }))?.id ?? 'new' },
    update: {
      careerGoal,
      plan90Days: result.weeks ?? fallbackRoadmap.weeks,
      plan30Days: result.days ?? fallbackRoadmap.days,
      milestones: result.milestones ?? fallbackRoadmap.milestones,
    },
    create: {
      userId,
      careerGoal,
      plan90Days: result.weeks ?? fallbackRoadmap.weeks,
      plan30Days: result.days ?? fallbackRoadmap.days,
      milestones: result.milestones ?? fallbackRoadmap.milestones,
    },
  });

  return roadmap;
}

export async function getRoadmap(userId: string) {
  return prisma.roadmap.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
}

export async function updateWeekStatus(userId: string, weekNum: number, status: string) {
  const roadmap = await prisma.roadmap.findFirst({ where: { userId } });
  if (!roadmap) throw new AppError('Roadmap not found', 404);

  const weekStatus = (roadmap.weekStatus as Record<string, string>) ?? {};
  weekStatus[String(weekNum)] = status;

  return prisma.roadmap.update({ where: { id: roadmap.id }, data: { weekStatus } });
}

export async function updateDayComplete(userId: string, dayNum: number, completed: boolean) {
  const roadmap = await prisma.roadmap.findFirst({ where: { userId } });
  if (!roadmap) throw new AppError('Roadmap not found', 404);

  const dayStatus = (roadmap.dayStatus as Record<string, boolean>) ?? {};
  dayStatus[String(dayNum)] = completed;

  return prisma.roadmap.update({ where: { id: roadmap.id }, data: { dayStatus } });
}
