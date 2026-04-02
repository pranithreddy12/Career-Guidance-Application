// ─── Auth ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  onboarding?: { completed: boolean; step: number };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ─── Profile ─────────────────────────────────────────────────────────────────
export interface TraitScores {
  analytical: number;
  creative: number;
  social: number;
  leadership: number;
  detailOriented: number;
  empathetic: number;
  entrepreneurial: number;
  technical: number;
}

export interface OcrData {
  rawText: string;
  subjects: Record<string, number>;
  overallPercentage: number;
  strongSubjects: string[];
  weakSubjects: string[];
}

export interface Profile {
  id: string;
  userId: string;
  grade?: string;
  school?: string;
  bio?: string;
  avatarUrl?: string;
  interests: string[];
  hobbies: string[];
  strengths: string[];
  weaknesses: string[];
  marksheetUrl?: string;
  ocrData?: OcrData;
  quizAnswers?: Record<string, string[]>;
  quizScores?: TraitScores;
  scenarioAnswers?: Record<string, string>;
  careerMaturity?: number;
  selectedCareerId?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Career ──────────────────────────────────────────────────────────────────
export interface CareerSuggestion {
  career: string;
  description: string;
  compatibilityScore: number;
  whyItFits: string[];
  keySkillsRequired: string[];
  educationPath: string;
  averageSalary: string;
  demandLevel: 'high' | 'medium' | 'low';
  timeToEntry: string;
  dailyLifePreview: string;
  famousExamples: string[];
}

export interface CareerResult {
  id: string;
  userId: string;
  suggestions: CareerSuggestion[];
  compatibilityScore: number;
  skillGap?: SkillGap;
  futurePosition?: FuturePosition;
  dailyLifePreview?: DailyLife;
  generatedAt: string;
}

export interface SkillGap {
  hasSkills: string[];
  missingSkills: string[];
  partialSkills: { skill: string; currentLevel: number; requiredLevel: number }[];
  gapScore: number;
  priorityLearningPath: string[];
}

export interface FuturePosition {
  title: string;
  timeline: string;
  salaryRange: string;
  currentPosition: string;
  milestones: string[];
  trendingIn: string[];
}

export interface DailyLife {
  narrative: string;
  timeline: { time: string; activity: string }[];
  tools: string[];
  bestPart: string;
  hardestPart: string;
}

// ─── Roadmap ─────────────────────────────────────────────────────────────────
export interface RoadmapWeek {
  weekNumber: number;
  theme: string;
  goals: string[];
  resources: string[];
  milestoneCheck: string;
}

export interface RoadmapDay {
  day: number;
  focus: string;
  task: string;
  duration: string;
  resource: string;
  type: 'learn' | 'practice' | 'explore' | 'reflect';
}

export interface RoadmapMilestone {
  day: number;
  title: string;
  description: string;
}

export interface Roadmap {
  id: string;
  userId: string;
  careerGoal: string;
  plan90Days: RoadmapWeek[];
  plan30Days: RoadmapDay[];
  milestones: RoadmapMilestone[];
  weekStatus: Record<string, 'not_started' | 'in_progress' | 'done'>;
  dayStatus: Record<string, boolean>;
  createdAt: string;
  updatedAt: string;
}

// ─── Courses ─────────────────────────────────────────────────────────────────
export interface Course {
  id: string;
  title: string;
  provider: string;
  url: string;
  skills: string[];
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  rating: number;
  imageUrl?: string;
  category: string;
}

export interface CourseProgress {
  id: string;
  userId: string;
  courseId: string;
  course: Course;
  percent: number;
  startedAt: string;
  completedAt?: string;
}

// ─── Stories ─────────────────────────────────────────────────────────────────
export interface PeerStory {
  id: string;
  name: string;
  career: string;
  background: string;
  story: string;
  imageUrl?: string;
  tags: string[];
}

// ─── Dashboard ───────────────────────────────────────────────────────────────
export interface DashboardData {
  profile: Profile | null;
  onboarding: { completed: boolean; step: number } | null;
  careerResult: CareerResult | null;
  roadmap: Roadmap | null;
  courseProgress: CourseProgress[];
  stories: PeerStory[];
}

// ─── API ─────────────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  message: string;
}

// ─── Onboarding ──────────────────────────────────────────────────────────────
export const INTERESTS = [
  'Technology', 'Arts', 'Science', 'Business', 'Health & Medicine',
  'Sports', 'Social Work', 'Design', 'Law', 'Finance',
  'Education', 'Environment', 'Music', 'Writing', 'Photography',
  'Engineering', 'Research', 'Entrepreneurship', 'Media & Film', 'Agriculture',
  "I don't know what I like",
] as const;

export type Interest = typeof INTERESTS[number];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1', question: "You're given a broken gadget. What do you do?",
    options: [
      { label: 'Take it apart to understand how it works', trait: 'technical' },
      { label: 'Look up tutorials and follow instructions', trait: 'analytical' },
      { label: 'Ask a friend who knows electronics', trait: 'social' },
      { label: 'Think of a creative way to repurpose it', trait: 'creative' },
    ],
  },
  {
    id: 'q2', question: 'In a group project, you naturally become...',
    options: [
      { label: 'The one who leads and delegates tasks', trait: 'leadership' },
      { label: 'The one who plans and organizes details', trait: 'detailOriented' },
      { label: 'The creative mind with fresh ideas', trait: 'creative' },
      { label: 'The one who keeps the team motivated', trait: 'social' },
    ],
  },
  {
    id: 'q3', question: 'Which subject do you enjoy most even when it is hard?',
    options: [
      { label: 'Mathematics or Physics', trait: 'analytical' },
      { label: 'Biology or Environmental Science', trait: 'empathetic' },
      { label: 'History, Literature, or Social studies', trait: 'social' },
      { label: 'Computer Science or Technology', trait: 'technical' },
    ],
  },
  {
    id: 'q4', question: 'Your friend is feeling very stressed about exams. You...',
    options: [
      { label: 'Help them make a study plan', trait: 'analytical' },
      { label: 'Listen to them and offer emotional support', trait: 'empathetic' },
      { label: 'Suggest they take a break and do something fun', trait: 'creative' },
      { label: 'Quiz them and help them revise', trait: 'leadership' },
    ],
  },
  {
    id: 'q5', question: 'If you had ₹1 lakh to invest, you would...',
    options: [
      { label: 'Start a small business or side project', trait: 'entrepreneurial' },
      { label: 'Put it in stocks or mutual funds', trait: 'analytical' },
      { label: 'Buy equipment for a creative hobby', trait: 'creative' },
      { label: 'Save it in a fixed deposit for security', trait: 'detailOriented' },
    ],
  },
  {
    id: 'q6', question: 'What kind of work environment excites you most?',
    options: [
      { label: 'A lab or technical workspace', trait: 'technical' },
      { label: 'A busy creative studio or office', trait: 'creative' },
      { label: 'Outdoors or in the field', trait: 'social' },
      { label: 'My own space — independent and self-managed', trait: 'entrepreneurial' },
    ],
  },
  {
    id: 'q7', question: 'When you face a big problem, your first instinct is to...',
    options: [
      { label: 'Break it into smaller parts and solve step by step', trait: 'analytical' },
      { label: 'Ask people who have faced it before', trait: 'social' },
      { label: 'Try different approaches until something works', trait: 'technical' },
      { label: 'Think of a completely new way to tackle it', trait: 'creative' },
    ],
  },
  {
    id: 'q8', question: 'Which of these activities sounds most fun on a weekend?',
    options: [
      { label: 'Building or coding something cool', trait: 'technical' },
      { label: 'Drawing, painting, or making music', trait: 'creative' },
      { label: 'Volunteering or helping your community', trait: 'empathetic' },
      { label: 'Reading, researching, or learning something new', trait: 'analytical' },
    ],
  },
  {
    id: 'q9', question: 'What is your dream achievement in 10 years?',
    options: [
      { label: 'Running my own successful company', trait: 'entrepreneurial' },
      { label: 'Being an expert and thought leader in my field', trait: 'analytical' },
      { label: 'Making a real difference in people\'s lives', trait: 'empathetic' },
      { label: 'Creating something that is recognized worldwide', trait: 'creative' },
    ],
  },
  {
    id: 'q10', question: 'How do you prefer to learn new skills?',
    options: [
      { label: 'By reading and researching deeply', trait: 'analytical' },
      { label: 'By doing and experimenting', trait: 'technical' },
      { label: 'By watching others and then trying it', trait: 'social' },
      { label: 'By taking my own unique approach', trait: 'creative' },
    ],
  },
  {
    id: 'q11', question: 'What role would you play in a startup?',
    options: [
      { label: 'CEO — setting direction and vision', trait: 'leadership' },
      { label: 'CTO — building the technical product', trait: 'technical' },
      { label: 'CMO — telling the story to the world', trait: 'creative' },
      { label: 'CFO — managing numbers and strategy', trait: 'analytical' },
    ],
  },
  {
    id: 'q12', question: 'How do you feel about rules and routines?',
    options: [
      { label: 'I thrive with clear structure and processes', trait: 'detailOriented' },
      { label: 'I follow rules but look for better ways', trait: 'analytical' },
      { label: 'I prefer flexibility and creativity', trait: 'creative' },
      { label: 'I work best when I set my own rules', trait: 'entrepreneurial' },
    ],
  },
  {
    id: 'q13', question: 'Which achievement would make you most proud?',
    options: [
      { label: 'Publishing research that helps thousands', trait: 'analytical' },
      { label: 'Designing a product used by millions', trait: 'creative' },
      { label: 'Building a team that achieves great things', trait: 'leadership' },
      { label: 'Teaching others to reach their potential', trait: 'empathetic' },
    ],
  },
  {
    id: 'q14', question: 'Your concentration is sharpest when...',
    options: [
      { label: 'I\'m solving a complex logical puzzle', trait: 'analytical' },
      { label: 'I\'m deep in a creative flow state', trait: 'creative' },
      { label: 'I\'m helping someone through a problem', trait: 'empathetic' },
      { label: 'I\'m building or making something tangible', trait: 'technical' },
    ],
  },
  {
    id: 'q15', question: 'What makes you stay up late energized (not anxious)?',
    options: [
      { label: 'A challenging project I want to finish', trait: 'technical' },
      { label: 'A creative idea that is flowing perfectly', trait: 'creative' },
      { label: 'A plan coming together beautifully', trait: 'detailOriented' },
      { label: 'A business or bold idea I want to pursue', trait: 'entrepreneurial' },
    ],
  },
] as const;

export const SCENARIO_QUESTIONS = [
  'A friend dreams of becoming a cricketer but their parents insist on engineering. What advice would you give them about following their passion while making a plan?',
  'A classmate topped in Biology but hates the idea of becoming a doctor. They\'re confused about their future. How would you help them think it through?',
  'Someone you know from a small village wants to become a software engineer but has no laptop, no internet, and no coaching. What would you suggest?',
  'A student is torn between a stable government job and starting a risky business. What factors should they consider before deciding?',
  'Your friend is very talented at drawing but everyone tells them "art is not a career." How would you encourage them — and what real career paths would you mention?',
] as const;
