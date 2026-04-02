import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { prisma } from '../../config/database';
import { successResponse } from '../../utils/apiResponse';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const stories = await prisma.peerStory.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
    });
    res.json(successResponse(stories));
  } catch (err) { next(err); }
});

export default router;
