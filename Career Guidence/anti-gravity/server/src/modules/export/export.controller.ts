import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { generatePdf } from './pdf.service';
import { prisma } from '../../config/database';

export async function exportPdf(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { name: true },
    });
    const pdfBuffer = await generatePdf(req.user!.id);
    const filename = `ANTI_GRAVITY_Report_${(user?.name ?? 'Student').replace(/\s+/g, '_')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (err) { next(err); }
}
