import { Redis } from 'ioredis';
import { Queue } from 'bullmq';
import { env } from './env';
import { logger } from '../utils/logger';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
});

redis.on('connect', () => logger.info('✅ Redis connected'));
redis.on('error', (err) => logger.error('❌ Redis error:', err));

export const emailQueue = new Queue('email', {
  connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }),
});

export const pdfQueue = new Queue('pdf', {
  connection: new Redis(env.REDIS_URL, { maxRetriesPerRequest: null }),
});
