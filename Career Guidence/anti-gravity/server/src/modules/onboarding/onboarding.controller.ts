import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as service from './onboarding.service';
import { successResponse } from '../../utils/apiResponse';

export async function getStatus(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.getOnboardingStatus(req.user!.id);
    res.json(successResponse(data));
  } catch (err) { next(err); }
}

export async function saveInterests(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { interests, hobbies } = req.body;
    const data = await service.saveInterests(req.user!.id, interests, hobbies ?? []);
    res.json(successResponse(data, 'Interests saved'));
  } catch (err) { next(err); }
}

export async function saveQuiz(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.saveQuizAnswers(req.user!.id, req.body.answers);
    res.json(successResponse(data, 'Quiz saved'));
  } catch (err) { next(err); }
}

export async function saveScenario(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.saveScenarioAnswers(req.user!.id, req.body.answers);
    res.json(successResponse(data, 'Scenario evaluation complete'));
  } catch (err) { next(err); }
}

export async function complete(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await service.completeOnboarding(req.user!.id);
    res.json(successResponse(data, 'Onboarding complete! Your journey begins.'));
  } catch (err) { next(err); }
}
