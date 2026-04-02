import path from 'path';
import Tesseract from 'tesseract.js';
import { logger } from '../../utils/logger';

export interface OcrResult {
  rawText: string;
  subjects: Record<string, number>;
  overallPercentage: number;
  strongSubjects: string[];
  weakSubjects: string[];
}

export async function extractMarksheetData(filePath: string): Promise<OcrResult> {
  try {
    const ext = path.extname(filePath).toLowerCase();
    let imageFile = filePath;

    // Tesseract works with images; treat PDF as image for now
    const { data } = await Tesseract.recognize(imageFile, 'eng', {
      logger: (m) => logger.debug(`OCR: ${m.status} ${Math.round((m.progress ?? 0) * 100)}%`),
    });

    const rawText = data.text;
    const subjects = parseSubjectGrades(rawText);
    const values = Object.values(subjects);
    const overallPercentage =
      values.length > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
    const average = overallPercentage;
    const strongSubjects = Object.entries(subjects)
      .filter(([, v]) => v >= average + 5)
      .map(([k]) => k);
    const weakSubjects = Object.entries(subjects)
      .filter(([, v]) => v < average - 5)
      .map(([k]) => k);

    return { rawText, subjects, overallPercentage, strongSubjects, weakSubjects };
  } catch (err) {
    logger.error('OCR failed:', err);
    // Return empty result on failure rather than crashing
    return {
      rawText: '',
      subjects: {},
      overallPercentage: 0,
      strongSubjects: [],
      weakSubjects: [],
    };
  }
}

function parseSubjectGrades(text: string): Record<string, number> {
  const subjects: Record<string, number> = {};
  const subjectPatterns = [
    /(?:Mathematics?|Math|Maths)\s*[:\-|]?\s*(\d{1,3})/gi,
    /(?:Science|Physics|Chemistry|Biology)\s*[:\-|]?\s*(\d{1,3})/gi,
    /(?:English)\s*[:\-|]?\s*(\d{1,3})/gi,
    /(?:Social\s*Science|History|Geography|Civics)\s*[:\-|]?\s*(\d{1,3})/gi,
    /(?:Computer\s*Science|IT|Informatics)\s*[:\-|]?\s*(\d{1,3})/gi,
    /(?:Hindi|Tamil|Telugu|Kannada|Malayalam|Bengali|Marathi)\s*[:\-|]?\s*(\d{1,3})/gi,
    /(?:Economics|Accounts?|Commerce|Business)\s*[:\-|]?\s*(\d{1,3})/gi,
  ];

  for (const pattern of subjectPatterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const subjectName = match[0].replace(/\d+.*/, '').trim().split(/\s+/)[0];
      const grade = parseInt(match[1], 10);
      if (!isNaN(grade) && grade <= 100 && grade >= 0) {
        subjects[subjectName] = grade;
      }
    }
  }

  // Fallback: try generic "Subject: Score" pattern
  if (Object.keys(subjects).length === 0) {
    const genericPattern = /([A-Za-z][A-Za-z\s]{2,20})[:\-|]\s*(\d{2,3})/g;
    let m;
    while ((m = genericPattern.exec(text)) !== null) {
      const grade = parseInt(m[2], 10);
      if (!isNaN(grade) && grade <= 100) {
        subjects[m[1].trim()] = grade;
      }
    }
  }

  return subjects;
}
