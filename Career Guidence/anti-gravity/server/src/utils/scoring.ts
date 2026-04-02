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

export interface ScoringInput {
  traits: TraitScores;
  interests: string[];
  subjects: Record<string, number>; // subject -> grade percentage
  careerKeywords: string[]; // keywords for the target career
  careerTraits: string[]; // trait names needed for career
}

/**
 * Compute a compatibility score (0-100) between student profile and a career
 */
export function computeCompatibilityScore(input: ScoringInput): {
  total: number;
  interestAlignment: number;
  skillReadiness: number;
  personalityFit: number;
  academicMatch: number;
} {
  const { traits, interests, subjects, careerKeywords, careerTraits } = input;

  // Interest alignment: how many career keywords match student interests
  const interestMatches = interests.filter((i) =>
    careerKeywords.some((kw) => i.toLowerCase().includes(kw.toLowerCase())),
  ).length;
  const interestAlignment = Math.min(100, (interestMatches / Math.max(careerKeywords.length, 1)) * 100 * 2);

  // Personality fit: average of relevant traits normalized to 100
  const traitValues = careerTraits.map((t) => traits[t as keyof TraitScores] ?? 50);
  const personalityFit = traitValues.length > 0 ? traitValues.reduce((a, b) => a + b, 0) / traitValues.length : 50;

  // Academic match: average of relevant subjects
  const subjectScores = Object.values(subjects);
  const academicMatch = subjectScores.length > 0 ? subjectScores.reduce((a, b) => a + b, 0) / subjectScores.length : 60;

  // Skill readiness: base score (will be refined by AI skill gap)
  const skillReadiness = (academicMatch + personalityFit) / 2;

  const total = interestAlignment * 0.3 + personalityFit * 0.3 + academicMatch * 0.2 + skillReadiness * 0.2;

  return {
    total: Math.round(Math.min(100, Math.max(0, total))),
    interestAlignment: Math.round(Math.min(100, interestAlignment)),
    personalityFit: Math.round(Math.min(100, personalityFit)),
    academicMatch: Math.round(Math.min(100, academicMatch)),
    skillReadiness: Math.round(Math.min(100, skillReadiness)),
  };
}

/**
 * Normalize quiz answer scores to trait dimensions
 */
export function normalizeQuizScores(rawAnswers: Record<string, string[]>): TraitScores {
  const scores: TraitScores = {
    analytical: 50,
    creative: 50,
    social: 50,
    leadership: 50,
    detailOriented: 50,
    empathetic: 50,
    entrepreneurial: 50,
    technical: 50,
  };

  // Each answer increments its mapped trait by 10 points
  Object.values(rawAnswers).flat().forEach((trait) => {
    if (trait in scores) {
      scores[trait as keyof TraitScores] = Math.min(100, scores[trait as keyof TraitScores] + 10);
    }
  });

  return scores;
}
