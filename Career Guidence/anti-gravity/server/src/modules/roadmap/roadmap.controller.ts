import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as service from './roadmap.service';
import { successResponse } from '../../utils/apiResponse';

export async function generate(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.generateRoadmap(req.user!.id, req.body.careerGoal);
    res.json(successResponse(data, '90-day roadmap generated'));
  } catch (err) { next(err); }
}

export async function get(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getRoadmap(req.user!.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function updateWeek(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.updateWeekStatus(req.user!.id, Number(req.params.weekNum), req.body.status);
    res.json(successResponse(data, 'Week status updated'));
  } catch (err) { next(err); }
}

export async function updateDay(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.updateDayComplete(req.user!.id, Number(req.params.dayNum), req.body.completed);
    res.json(successResponse(data, 'Day marked'));
  } catch (err) { next(err); }
}
