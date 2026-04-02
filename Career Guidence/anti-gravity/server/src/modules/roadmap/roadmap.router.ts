import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import * as controller from './roadmap.controller';

const router = Router();
router.use(authMiddleware);

router.post('/generate', controller.generate);
router.get('/', controller.get);
router.patch('/week/:weekNum/status', controller.updateWeek);
router.patch('/day/:dayNum/complete', controller.updateDay);

export default router;
