import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';

import { env } from './config/env';
import { errorMiddleware } from './middleware/error.middleware';
import { logger } from './utils/logger';

import authRouter from './modules/auth/auth.router';
import studentRouter from './modules/student/student.router';
import onboardingRouter from './modules/onboarding/onboarding.router';
import careerRouter from './modules/career/career.router';
import roadmapRouter from './modules/roadmap/roadmap.router';
import coursesRouter from './modules/courses/courses.router';
import uploadRouter from './modules/upload/upload.router';
import exportRouter from './modules/export/export.router';
import storiesRouter from './modules/stories/stories.router';

const app = express();

// ─── Security ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Static uploads ──────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.resolve(env.LOCAL_UPLOAD_PATH)));

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ─── API Routes ──────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/student', studentRouter);
app.use('/api/onboarding', onboardingRouter);
app.use('/api/career', careerRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/export', exportRouter);
app.use('/api/stories', storiesRouter);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found', data: null, error: 'NOT_FOUND' }));

// ─── Global Error Handler ────────────────────────────────────────────────────
app.use(errorMiddleware);

export default app;
