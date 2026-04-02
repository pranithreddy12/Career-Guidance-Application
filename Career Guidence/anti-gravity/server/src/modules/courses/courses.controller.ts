import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as service from './courses.service';
import { successResponse } from '../../utils/apiResponse';

export async function recommend(req: AuthRequest, res: Response, next: NextFunction) {
  try { res.json(successResponse(await service.recommendCourses(req.user!.id))); } catch (err) { next(err); }
}
export async function getAll(req: AuthRequest, res: Response, next: NextFunction) {
  try { res.json(successResponse(await service.getAllCourses(req.query as Record<string, string>))); } catch (err) { next(err); }
}
export async function start(req: AuthRequest, res: Response, next: NextFunction) {
  try { res.json(successResponse(await service.startCourse(req.user!.id, req.params.id), 'Course started')); } catch (err) { next(err); }
}
export async function updateProgress(req: AuthRequest, res: Response, next: NextFunction) {
  try { res.json(successResponse(await service.updateProgress(req.user!.id, req.params.id, req.body.percent))); } catch (err) { next(err); }
}
export async function getProgress(req: AuthRequest, res: Response, next: NextFunction) {
  try { res.json(successResponse(await service.getCourseProgress(req.user!.id))); } catch (err) { next(err); }
}
