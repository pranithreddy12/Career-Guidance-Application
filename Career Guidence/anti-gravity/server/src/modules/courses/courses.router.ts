import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import * as controller from './courses.controller';

const router = Router();
router.use(authMiddleware);

router.get('/recommend', controller.recommend);
router.get('/progress', controller.getProgress);
router.get('/', controller.getAll);
router.post('/:id/start', controller.start);
router.patch('/:id/progress', controller.updateProgress);

export default router;
