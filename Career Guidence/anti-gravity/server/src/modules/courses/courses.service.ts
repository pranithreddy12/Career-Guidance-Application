import { prisma } from '../../config/database';
import { AppError } from '../../middleware/error.middleware';

export async function recommendCourses(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const interests = profile?.interests ?? [];

  const courses = await prisma.course.findMany({
    where: {
      OR: [
        { skills: { hasSome: interests } },
        { category: { in: interests } },
      ],
    },
    orderBy: { rating: 'desc' },
    take: 12,
  });

  if (courses.length < 6) {
    const allCourses = await prisma.course.findMany({ orderBy: { rating: 'desc' }, take: 12 });
    return allCourses;
  }

  return courses;
}

export async function getAllCourses(filters: {
  skill?: string;
  provider?: string;
  level?: string;
  category?: string;
}) {
  return prisma.course.findMany({
    where: {
      ...(filters.provider && { provider: { contains: filters.provider, mode: 'insensitive' } }),
      ...(filters.level && { level: filters.level }),
      ...(filters.category && { category: { contains: filters.category, mode: 'insensitive' } }),
      ...(filters.skill && { skills: { has: filters.skill } }),
    },
    orderBy: { rating: 'desc' },
  });
}

export async function startCourse(userId: string, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new AppError('Course not found', 404);

  return prisma.courseProgress.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: {},
    create: { userId, courseId, percent: 0 },
    include: { course: true },
  });
}

export async function updateProgress(userId: string, courseId: string, percent: number) {
  const existing = await prisma.courseProgress.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!existing) throw new AppError('Course not started', 404);

  return prisma.courseProgress.update({
    where: { userId_courseId: { userId, courseId } },
    data: {
      percent,
      completedAt: percent >= 100 ? new Date() : null,
    },
    include: { course: true },
  });
}

export async function getCourseProgress(userId: string) {
  return prisma.courseProgress.findMany({
    where: { userId },
    include: { course: true },
    orderBy: { startedAt: 'desc' },
  });
}
