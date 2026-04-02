import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { errorResponse } from '../utils/apiResponse';

export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json(
        errorResponse(JSON.stringify(result.error.flatten().fieldErrors), 'Validation failed'),
      );
    }
    req.body = result.data;
    next();
  };
}
