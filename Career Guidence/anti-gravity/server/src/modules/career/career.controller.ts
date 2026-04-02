import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as service from './career.service';
import { successResponse } from '../../utils/apiResponse';

export async function suggest(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.generateCareerSuggestions(req.user!.id);
    res.json(successResponse(data, 'Career suggestions generated'));
  } catch (err) { next(err); }
}

export async function getSuggestions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getCareerSuggestions(req.user!.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function getCareer(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getCareerById(req.user!.id, req.params.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function selectCareer(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.selectCareer(req.user!.id, req.params.id);
    res.json(successResponse(data, 'Career goal set!'));
  } catch (err) { next(err); }
}

export async function getSkillGap(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getSkillGap(req.user!.id, req.params.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function getDailyLife(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getDailyLife(req.user!.id, req.params.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function getFuturePosition(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getFuturePosition(req.user!.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}
