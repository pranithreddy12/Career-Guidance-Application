import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import * as controller from './student.controller';

const router = Router();
router.use(authMiddleware);

router.get('/profile', controller.getProfile);
router.patch('/profile', controller.updateProfile);
router.get('/dashboard', controller.getDashboard);

export default router;
