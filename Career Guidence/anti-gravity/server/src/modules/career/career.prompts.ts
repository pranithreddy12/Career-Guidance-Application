/**
 * career.prompts.ts — All GPT-4o prompt builders for the CareerAssist career engine
 * All prompts target Indian students aged 14-22, include INR salary context, Indian universities
 */

export interface StudentProfile {
  name?: string;
  interests: string[];
  hobbies: string[];
  traits: Record<string, number>;
  subjects: Record<string, number>;
  careerMaturity?: number;
  grade?: string;
}

// ─── 1. Career Suggestions ────────────────────────────────────────────────────

export function buildCareerSuggestionsPrompt(profile: StudentProfile): {
  system: string;
  user: string;
} {
  return {
    system: `You are an expert career counselor specializing in guiding Indian students aged 14-22. You have deep knowledge of Indian education pathways, entrance exams like JEE, NEET, CLAT, CAT, and career opportunities in India and globally. Always consider the Indian economic context, provide salary ranges in INR, and mention relevant Indian universities and institutions. Return ONLY valid JSON.`,
    user: `Analyze this student profile and suggest 6 career paths that best fit them:

Profile:
${JSON.stringify(profile, null, 2)}

Return a JSON object with key "careers" containing an array of exactly 6 career objects, each with this structure:
{
  "career": "Career Title",
  "description": "Brief 2-sentence description of this career",
  "compatibilityScore": 85,
  "whyItFits": ["reason1", "reason2", "reason3"],
  "keySkillsRequired": ["skill1", "skill2", "skill3", "skill4"],
  "educationPath": "Specific education pathway with Indian context (JEE/NEET/etc)",
  "averageSalary": "₹X LPA - ₹Y LPA (entry to senior level)",
  "demandLevel": "high",
  "timeToEntry": "X-Y years",
  "dailyLifePreview": "A vivid 2-sentence snapshot of a typical workday",
  "famousExamples": ["Indian personality 1", "Global personality 2"]
}`,
  };
}

// ─── 2. Skill Gap Analysis ─────────────────────────────────────────────────────

export function buildSkillGapPrompt(career: string, studentSkills: string[]): {
  system: string;
  user: string;
} {
  return {
    system: `You are a technical career analyst. Your job is to compare a student's current skill set with the skills required for a specific career. Be specific and actionable. Return ONLY valid JSON.`,
    user: `Career goal: ${career}
Student's current skills: ${studentSkills.join(', ') || 'None listed'}

Return a JSON object with:
{
  "hasSkills": ["skills the student already has that match this career"],
  "missingSkills": ["critical skills they need to develop"],
  "partialSkills": [
    { "skill": "skill name", "currentLevel": 30, "requiredLevel": 80 }
  ],
  "gapScore": 65,
  "priorityLearningPath": ["top 3 skills to learn first in order"]
}`,
  };
}

// ─── 3. 90-Day Roadmap ─────────────────────────────────────────────────────────

export function buildRoadmapPrompt(
  career: string,
  skillGap: object,
  profile: StudentProfile,
): { system: string; user: string } {
  return {
    system: `You are a structured learning coach creating personalized 90-day career roadmaps for Indian students. Make plans realistic, with free/affordable Indian resources (NPTEL, YouTube, Coursera, etc.). Return ONLY valid JSON.`,
    user: `Create a detailed 90-day roadmap for this student to pursue: ${career}

Skill Gap: ${JSON.stringify(skillGap)}
Student Profile: ${JSON.stringify({ interests: profile.interests, grade: profile.grade })}

Return a JSON object with:
{
  "weeks": [
    {
      "weekNumber": 1,
      "theme": "Foundation Building",
      "goals": ["goal1", "goal2"],
      "resources": ["resource1 with URL or platform", "resource2"],
      "milestoneCheck": "What the student should be able to do by end of this week"
    }
    // ... 13 more weeks (total 14 weeks = ~90 days)
  ],
  "milestones": [
    { "day": 30, "title": "Milestone Title", "description": "What this achieves" },
    { "day": 60, "title": "Milestone Title", "description": "What this achieves" },
    { "day": 90, "title": "Milestone Title", "description": "What this achieves" }
  ],
  "days": [
    {
      "day": 1,
      "focus": "Topic focus",
      "task": "Specific task description",
      "duration": "45 minutes",
      "resource": "Resource name or URL",
      "type": "learn"
    }
    // ... 29 more days (total 30 days)
  ]
}`,
  };
}

// ─── 4. Scenario Evaluation ────────────────────────────────────────────────────

export function buildScenarioEvaluationPrompt(answers: Record<string, string>): {
  system: string;
  user: string;
} {
  return {
    system: `You are a career psychologist evaluating a student's career awareness and maturity based on their written answers to scenario-based questions. Score their understanding, empathy, problem-solving, and real-world knowledge. Return ONLY valid JSON.`,
    user: `Evaluate this student's career maturity from their answers:

${Object.entries(answers)
  .map(([q, a]) => `Q: ${q}\nA: ${a}`)
  .join('\n\n')}

Return a JSON object with:
{
  "score": 72,
  "maturityLevel": "Developing" | "Aware" | "Insightful" | "Advanced",
  "feedback": "2-3 sentence encouraging feedback with specific observations",
  "strengths": ["what they showed strength in"],
  "areasToGrow": ["specific areas to develop"]
}`,
  };
}

// ─── 5. Strength & Weakness Map ────────────────────────────────────────────────

export function buildStrengthWeaknessPrompt(
  traits: Record<string, number>,
  subjects: Record<string, number>,
): { system: string; user: string } {
  return {
    system: `You are a student strengths coach. Analyze personality traits and academic performance to identify genuine strengths and growth areas. Be encouraging and specific. Return ONLY valid JSON.`,
    user: `Student trait scores (0-100): ${JSON.stringify(traits)}
Subject performance (percentage): ${JSON.stringify(subjects)}

Return a JSON object with:
{
  "strengths": ["strength1", "strength2", "strength3", "strength4"],
  "weaknesses": ["area1", "area2", "area3"],
  "tips": {
    "strength1": "How to leverage this strength in career",
    "area1": "Specific actionable advice to improve this"
  }
}`,
  };
}

// ─── 6. Future Position ────────────────────────────────────────────────────────

export function buildFuturePositionPrompt(career: string, profile: StudentProfile): {
  system: string;
  user: string;
} {
  return {
    system: `You are a career trajectory analyst. Project realistic future career positions for Indian students based on their current profile and chosen career. Include Indian salary context and achievable timelines. Return ONLY valid JSON.`,
    user: `Project the future career trajectory for a student pursuing: ${career}
Current profile highlights: Grade ${profile.grade || 'high school'}, interests: ${profile.interests.slice(0, 3).join(', ')}

Return a JSON object with:
{
  "title": "Senior/Lead [Career Title]",
  "timeline": "5-7 years with consistent effort",
  "salaryRange": "₹25 LPA - ₹60 LPA",
  "currentPosition": "Entry Level [Career]",
  "milestones": [
    "Complete graduation/certification",
    "Land first job at a startup or mid-size company",
    "Develop specialization in a sub-domain",
    "Move to senior role or lead a small team"
  ],
  "trendingIn": ["Mumbai", "Bengaluru", "Hyderabad", "Pune"]
}`,
  };
}

// ─── 7. Daily Life Preview ─────────────────────────────────────────────────────

export function buildDailyLifePrompt(career: string): { system: string; user: string } {
  return {
    system: `You are a vivid storyteller who brings careers to life for young students. Create realistic, engaging "Day in the Life" previews for Indian professionals. Make it relatable, exciting, and honest. Return ONLY valid JSON.`,
    user: `Write a "Day in the Life" for a professional working as: ${career}
Set the story in an Indian metro city context (Bengaluru/Mumbai/Hyderabad).

Return a JSON object with:
{
  "narrative": "A 5-6 sentence engaging narrative about a typical workday, written in 2nd person ('You wake up...')",
  "timeline": [
    { "time": "7:00 AM", "activity": "Morning review of tasks and emails" },
    { "time": "9:30 AM", "activity": "Core work activity 1" },
    { "time": "12:30 PM", "activity": "Lunch and networking" },
    { "time": "2:00 PM", "activity": "Core work activity 2" },
    { "time": "5:00 PM", "activity": "Review, collaboration" },
    { "time": "7:00 PM", "activity": "Learning and wind-down" }
  ],
  "tools": ["tool1", "tool2", "tool3"],
  "bestPart": "The most exciting part of this career",
  "hardestPart": "The most challenging aspect to prepare for"
}`,
  };
}
