import { prisma } from '../../config/database';
import { AppError } from '../../middleware/error.middleware';

export async function getProfile(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
  });
  if (!profile) throw new AppError('Profile not found', 404);
  return profile;
}

export async function updateProfile(userId: string, data: Record<string, unknown>) {
  return prisma.profile.upsert({
    where: { userId },
    update: data,
    create: { userId, ...data },
  });
}

export async function getDashboard(userId: string) {
  const [profile, onboarding, careerResult, roadmap, courseProgress, stories] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.onboarding.findUnique({ where: { userId } }),
    prisma.careerResult.findFirst({
      where: { userId },
      orderBy: { generatedAt: 'desc' },
    }),
    prisma.roadmap.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.courseProgress.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { startedAt: 'desc' },
      take: 6,
    }),
    prisma.peerStory.findMany({ take: 4, orderBy: { createdAt: 'desc' } }),
  ]);

  return {
    profile,
    onboarding,
    careerResult,
    roadmap,
    courseProgress,
    stories,
  };
}
