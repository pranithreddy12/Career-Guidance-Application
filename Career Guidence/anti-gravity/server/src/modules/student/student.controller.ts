import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as studentService from './student.service';
import { successResponse } from '../../utils/apiResponse';

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await studentService.getProfile(req.user!.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await studentService.updateProfile(req.user!.id, req.body);
    res.json(successResponse(data, 'Profile updated'));
  } catch (err) { next(err); }
}

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await studentService.getDashboard(req.user!.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}
