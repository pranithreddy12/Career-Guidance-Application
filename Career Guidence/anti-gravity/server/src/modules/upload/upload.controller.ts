import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { extractMarksheetData } from './ocr.service';
import { uploadFile } from '../../services/storage.service';
import { prisma } from '../../config/database';
import { successResponse } from '../../utils/apiResponse';
import { AppError } from '../../middleware/error.middleware';

export async function uploadMarksheet(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError('No file uploaded', 400);
    const userId = req.user!.id;

    const fileUrl = await uploadFile(
      req.file.path,
      `marksheets/${userId}-${Date.now()}${require('path').extname(req.file.originalname)}`,
      req.file.mimetype,
    );

    const ocrData = await extractMarksheetData(req.file.path);

    await prisma.profile.update({
      where: { userId },
      data: { marksheetUrl: fileUrl, ocrData },
    });

    res.json(successResponse({ fileUrl, ocrData }, 'Marksheet processed successfully'));
  } catch (err) { next(err); }
}

export async function getMarksheetResult(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: req.user!.id },
      select: { marksheetUrl: true, ocrData: true },
    });
    res.json(successResponse(profile));
  } catch (err) { next(err); }
}
