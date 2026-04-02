import OpenAI from 'openai';
import { env } from '../config/env';
import { logger } from '../utils/logger';

let openaiClient: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openaiClient) {
    if (!env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    openaiClient = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return openaiClient;
}

export async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  temperature = 0.7,
): Promise<string> {
  try {
    const client = getClient();
    const response = await client.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature,
      response_format: { type: 'json_object' },
    });
    return response.choices[0]?.message?.content ?? '{}';
  } catch (err) {
    logger.error('OpenAI API call failed:', err);
    throw err;
  }
}

export async function safeCallOpenAI<T>(
  systemPrompt: string,
  userPrompt: string,
  fallback: T,
  temperature = 0.7,
): Promise<T> {
  try {
    const raw = await callOpenAI(systemPrompt, userPrompt, temperature);
    const parsed = JSON.parse(raw);
    return parsed as T;
  } catch (err) {
    logger.warn('OpenAI call failed, using fallback:', err);
    return fallback;
  }
}
