import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import * as controller from './onboarding.controller';

const router = Router();
router.use(authMiddleware);

router.get('/status', controller.getStatus);
router.post('/interests', controller.saveInterests);
router.post('/quiz', controller.saveQuiz);
router.post('/scenario', controller.saveScenario);
router.post('/complete', controller.complete);

export default router;
