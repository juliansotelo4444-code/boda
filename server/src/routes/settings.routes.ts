import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

const UpdateSettingsSchema = z.object({
  groomName: z.string().optional(),
  brideName: z.string().optional(),
  weddingDate: z.string().optional(),
  venueName: z.string().optional(),
  venueAddress: z.string().optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  totalBudget: z.number().nonnegative().optional(),
  currency: z.string().optional(),
  isRsvpOpen: z.boolean().optional(),
  heroImageUrl: z.string().optional().nullable(),
  avatarUrl: z.string().optional().nullable(),
  heroTitle: z.string().optional(),
  heroSubtitle: z.string().optional(),
  welcomeText: z.string().optional().nullable(),
  honeymoonDestination: z.string().optional(),
  honeymoonDates: z.string().optional().nullable(),
  honeymoonDescription: z.string().optional().nullable(),
  honeymoonBudget: z.number().nonnegative().optional(),
  storyHeadline: z.string().optional().nullable(),
  storyNarrative: z.string().optional().nullable(),
});

// GET /api/settings (Público / Admin)
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const settings = await prisma.weddingSettings.findUnique({
      where: { id: 'singleton' },
    });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener configuración de la boda' });
  }
});

// PUT /api/settings (Protegido Admin)
router.put('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const data = UpdateSettingsSchema.parse(req.body);

    const updated = await prisma.weddingSettings.upsert({
      where: { id: 'singleton' },
      update: {
        ...data,
        weddingDate: data.weddingDate
          ? new Date(/(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(data.weddingDate) ? data.weddingDate : `${data.weddingDate}-03:00`)
          : undefined,
      },
      create: {
        id: 'singleton',
        groomName: data.groomName || 'Julián',
        brideName: data.brideName || 'Yanet',
        weddingDate: data.weddingDate
          ? new Date(/(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(data.weddingDate) ? data.weddingDate : `${data.weddingDate}-03:00`)
          : new Date('2027-10-09T21:00:00-03:00'),
        venueName: data.venueName || 'Ituzaingó · Buenos Aires',
        venueAddress: data.venueAddress || 'Ituzaingó, Buenos Aires',
        totalBudget: data.totalBudget ?? 25000000,
        currency: data.currency || 'ARS',
      },
    });

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.flatten() });
      return;
    }
    res.status(500).json({ error: 'Error al actualizar configuración' });
  }
});

export default router;
