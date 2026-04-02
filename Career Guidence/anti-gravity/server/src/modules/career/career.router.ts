import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import * as controller from './career.controller';

const router = Router();
router.use(authMiddleware);

router.post('/suggest', controller.suggest);
router.get('/suggestions', controller.getSuggestions);
router.get('/future-position', controller.getFuturePosition);
router.get('/:id', controller.getCareer);
router.post('/select/:id', controller.selectCareer);
router.get('/skill-gap/:id', controller.getSkillGap);
router.get('/daily-life/:id', controller.getDailyLife);

export default router;
