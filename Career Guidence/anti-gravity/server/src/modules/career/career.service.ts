import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { safeCallOpenAI } from '../../services/openai.service';
import {
  buildCareerSuggestionsPrompt,
  buildSkillGapPrompt,
  buildFuturePositionPrompt,
  buildDailyLifePrompt,
  buildStrengthWeaknessPrompt,
  buildScenarioEvaluationPrompt,
  StudentProfile,
} from './career.prompts';
import { AppError } from '../../middleware/error.middleware';

// ─── Fallback Data ───────────────────────────────────────────────────────────
const fallbackCareers = [
  {
    career: 'Software Engineer',
    description: 'Build software products used by millions. A high-demand career in India and globally.',
    compatibilityScore: 75,
    whyItFits: ['Strong analytical thinking', 'Technology interest', 'Problem-solving aptitude'],
    keySkillsRequired: ['Programming', 'Data Structures', 'System Design', 'Communication'],
    educationPath: 'B.Tech (CS/IT) via JEE or private university. Tier-1: IITs, NITs, BITS.',
    averageSalary: '₹6 LPA - ₹40 LPA (entry to senior)',
    demandLevel: 'high',
    timeToEntry: '4-5 years',
    dailyLifePreview: 'You write code, attend stand-ups, review PRs, and ship features that reach real users every day.',
    famousExamples: ['Sundar Pichai', 'Sridhar Vembu'],
  },
  {
    career: 'Data Scientist',
    description: 'Extract insights from data to drive decisions. One of the fastest-growing roles in India.',
    compatibilityScore: 70,
    whyItFits: ['Analytical mindset', 'Math aptitude', 'Curiosity-driven learning'],
    keySkillsRequired: ['Python', 'Statistics', 'Machine Learning', 'SQL'],
    educationPath: 'B.Tech CS or BSc Statistics + specialization. IITs, IISC, Chennai Mathematical Institute.',
    averageSalary: '₹8 LPA - ₹50 LPA',
    demandLevel: 'high',
    timeToEntry: '4-6 years',
    dailyLifePreview: 'You analyze datasets, build predictive models, and present insights to business stakeholders.',
    famousExamples: ['Andrew Ng', 'DJ Patil'],
  },
  {
    career: 'Doctor (Medicine)',
    description: 'Diagnose and treat patients. A deeply respected and impactful career in India.',
    compatibilityScore: 65,
    whyItFits: ['Empathy', 'Science aptitude', 'Desire to help people'],
    keySkillsRequired: ['Biology', 'Chemistry', 'Patient Communication', 'Clinical Skills'],
    educationPath: 'MBBS via NEET-UG (708 marks+). AIIMS, JIPMER, top government colleges.',
    averageSalary: '₹8 LPA - ₹60 LPA (specialist)',
    demandLevel: 'high',
    timeToEntry: '5-10 years',
    dailyLifePreview: 'You consult patients, review tests, make diagnoses and work with a medical team to improve outcomes.',
    famousExamples: ['Devi Prasad Shetty', 'APJ Abdul Kalam (before presidency)'],
  },
  {
    career: 'UX/Product Designer',
    description: 'Design digital products that are beautiful and intuitive. High demand in startups.',
    compatibilityScore: 68,
    whyItFits: ['Creative thinking', 'Empathy for users', 'Visual aesthetics'],
    keySkillsRequired: ['Figma', 'User Research', 'Prototyping', 'Design Systems'],
    educationPath: 'B.Des at NID, NIFT, or Srishti. Bootcamps like Springboard also valid.',
    averageSalary: '₹5 LPA - ₹30 LPA',
    demandLevel: 'high',
    timeToEntry: '2-4 years',
    dailyLifePreview: 'You sketch wireframes, run usability tests, and collaborate with engineers to ship great interfaces.',
    famousExamples: ['Jony Ive', 'Rasika Shetty'],
  },
  {
    career: 'Chartered Accountant',
    description: 'Manage finances, audits and taxation for businesses. Highly respected profession.',
    compatibilityScore: 60,
    whyItFits: ['Detail-oriented', 'Number aptitude', 'Analytical skill'],
    keySkillsRequired: ['Accounting', 'Taxation', 'Auditing', 'Financial Reporting'],
    educationPath: 'CA via ICAI exam. CPT → IPCC → Final. Takes 4-5 years.',
    averageSalary: '₹7 LPA - ₹35 LPA',
    demandLevel: 'medium',
    timeToEntry: '4-5 years',
    dailyLifePreview: 'You review financial statements, advise clients on tax-saving, and ensure compliance.',
    famousExamples: ['Nirmala Sitharaman', 'Uday Kotak'],
  },
  {
    career: 'Entrepreneur',
    description: 'Build your own business from scratch. High-risk, high-reward path that India celebrates.',
    compatibilityScore: 62,
    whyItFits: ['Entrepreneurial spirit', 'Leadership', 'Creative problem solving'],
    keySkillsRequired: ['Business Development', 'Product Thinking', 'Sales', 'Resilience'],
    educationPath: 'Any degree helps. MBA from IIMs adds network. Start early with side projects.',
    averageSalary: 'Variable — ₹0 to unlimited',
    demandLevel: 'high',
    timeToEntry: '1-5 years',
    dailyLifePreview: 'You pitch investors, hire talent, solve customer problems and make critical decisions every day.',
    famousExamples: ['Mukesh Ambani', 'Ritesh Agarwal', 'Falguni Nayar'],
  },
];

// ─── Career Suggestions ──────────────────────────────────────────────────────
export async function generateCareerSuggestions(userId: string) {
  const cacheKey = `career:suggestions:${userId}`;
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const profile = await prisma.profile.findUnique({ where: { userId } });
  if (!profile) throw new AppError('Profile not found', 404);

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });

  const studentProfile: StudentProfile = {
    name: user?.name,
    interests: profile.interests,
    hobbies: profile.hobbies,
    traits: (profile.quizScores as Record<string, number>) ?? {},
    subjects: profile.ocrData
      ? ((profile.ocrData as Record<string, unknown>).subjects as Record<string, number>) ?? {}
      : {},
    careerMaturity: profile.careerMaturity ?? 60,
    grade: profile.grade ?? 'Class 10-12',
  };

  const prompt = buildCareerSuggestionsPrompt(studentProfile);
  const result = await safeCallOpenAI<{ careers: typeof fallbackCareers }>(
    prompt.system,
    prompt.user,
    { careers: fallbackCareers },
    0.7,
  );

  const suggestions = result.careers ?? fallbackCareers;
  const topScore = Math.max(...suggestions.map((c) => c.compatibilityScore));

  const careerResult = await prisma.careerResult.create({
    data: {
      userId,
      suggestions,
      compatibilityScore: topScore,
    },
  });

  await redis.setex(cacheKey, 86400, JSON.stringify({ careerResult, suggestions }));
  return { careerResult, suggestions };
}

export async function getCareerSuggestions(userId: string) {
  const result = await prisma.careerResult.findFirst({
    where: { userId },
    orderBy: { generatedAt: 'desc' },
  });
  if (!result) return null;
  return result;
}

export async function getCareerById(userId: string, careerId: string) {
  const result = await prisma.careerResult.findFirst({ where: { userId } });
  if (!result) throw new AppError('No career results found', 404);
  const suggestions = result.suggestions as typeof fallbackCareers;
  const career = suggestions[parseInt(careerId, 10)];
  if (!career) throw new AppError('Career not found', 404);
  return career;
}

export async function selectCareer(userId: string, careerId: string) {
  const result = await prisma.careerResult.findFirst({ where: { userId } });
  if (!result) throw new AppError('No career results found', 404);
  const suggestions = result.suggestions as typeof fallbackCareers;
  const career = suggestions[parseInt(careerId, 10)];
  if (!career) throw new AppError('Career not found', 404);
  await prisma.profile.update({
    where: { userId },
    data: { selectedCareerId: careerId },
  });
  return career;
}

export async function getSkillGap(userId: string, careerId: string) {
  const result = await prisma.careerResult.findFirst({ where: { userId } });
  if (!result) throw new AppError('No career results found', 404);
  const suggestions = result.suggestions as typeof fallbackCareers;
  const career = suggestions[parseInt(careerId, 10)];
  if (!career) throw new AppError('Career not found', 404);

  const profile = await prisma.profile.findUnique({ where: { userId } });
  const studentSkills = [
    ...(profile?.interests ?? []),
    ...(profile?.strengths ?? []),
  ];

  const prompt = buildSkillGapPrompt(career.career, studentSkills);
  const fallbackGap = {
    hasSkills: profile?.interests?.slice(0, 2) ?? [],
    missingSkills: career.keySkillsRequired.slice(2),
    partialSkills: [{ skill: career.keySkillsRequired[0], currentLevel: 30, requiredLevel: 80 }],
    gapScore: 65,
    priorityLearningPath: career.keySkillsRequired.slice(0, 3),
  };

  return safeCallOpenAI(prompt.system, prompt.user, fallbackGap, 0.5);
}

export async function getDailyLife(userId: string, careerId: string) {
  const result = await prisma.careerResult.findFirst({ where: { userId } });
  if (!result) throw new AppError('No career results found', 404);
  const suggestions = result.suggestions as typeof fallbackCareers;
  const career = suggestions[parseInt(careerId, 10)];
  if (!career) throw new AppError('Career not found', 404);

  const prompt = buildDailyLifePrompt(career.career);
  const fallback = {
    narrative: career.dailyLifePreview,
    timeline: [
      { time: '9:00 AM', activity: 'Start work and review priorities' },
      { time: '12:00 PM', activity: 'Core work and collaboration' },
      { time: '5:00 PM', activity: 'Review and wrap up' },
    ],
    tools: career.keySkillsRequired.slice(0, 3),
    bestPart: 'Creating impact every single day',
    hardestPart: 'Staying updated with rapidly changing industry',
  };

  return safeCallOpenAI(prompt.system, prompt.user, fallback, 0.7);
}

export async function getFuturePosition(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const result = await prisma.careerResult.findFirst({ where: { userId } });
  if (!result || !profile?.selectedCareerId) throw new AppError('Select a career goal first', 400);

  const suggestions = result.suggestions as typeof fallbackCareers;
  const career = suggestions[parseInt(profile.selectedCareerId, 10)];

  const studentProfile: StudentProfile = {
    interests: profile.interests,
    hobbies: profile.hobbies,
    traits: (profile.quizScores as Record<string, number>) ?? {},
    subjects: {},
    grade: profile.grade ?? 'Class 12',
  };

  const prompt = buildFuturePositionPrompt(career.career, studentProfile);
  const fallback = {
    title: `Senior ${career.career}`,
    timeline: '5-7 years with consistent effort',
    salaryRange: '₹20 LPA - ₹50 LPA',
    currentPosition: `Junior ${career.career}`,
    milestones: [
      'Complete relevant degree/certification',
      'Land first job or internship',
      'Develop specialization',
      'Lead projects or small team',
    ],
    trendingIn: ['Bengaluru', 'Mumbai', 'Hyderabad', 'Pune'],
  };

  return safeCallOpenAI(prompt.system, prompt.user, fallback, 0.7);
}
