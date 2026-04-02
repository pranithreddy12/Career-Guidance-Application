import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { uploadMiddleware } from '../../middleware/upload.middleware';
import * as controller from './upload.controller';

const router = Router();
router.use(authMiddleware);

router.post('/marksheet', uploadMiddleware.single('file'), controller.uploadMarksheet);
router.get('/marksheet/result', controller.getMarksheetResult);

export default router;
