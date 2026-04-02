import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { exportPdf } from './export.controller';

const router = Router();
router.use(authMiddleware);
router.get('/pdf', exportPdf);

export default router;
