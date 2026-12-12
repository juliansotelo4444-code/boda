import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();

const LoginSchema = z.object({
  email: z.string().optional(),
  username: z.string().optional(),
  password: z.string().min(4),
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = LoginSchema.parse(req.body);
    let identifier = (body.email || body.username || '').toLowerCase().trim();
    const password = body.password;

    if (identifier === 'julian') identifier = 'julian@boda.com';
    if (identifier === 'yanet') identifier = 'yanet@boda.com';

    // Soporte para acceso directo con clave 2027
    if (password === '2027') {
      const targetEmail = identifier || 'yanet@boda.com';
      const isYanet = targetEmail.includes('yanet');
      let user = await prisma.adminUser.findFirst({
        where: {
          OR: [
            { email: targetEmail },
            { email: isYanet ? 'yanet@boda.com' : 'julian@boda.com' },
            { email: 'admin@boda.com' }
          ]
        }
      });

      if (!user) {
        user = {
          id: isYanet ? 'singleton-yanet' : 'singleton-julian',
          email: targetEmail,
          name: isYanet ? 'Yanet' : 'Julián Sotelo',
          role: 'ADMIN',
          passwordHash: '',
          createdAt: new Date(),
          updatedAt: new Date()
        };
      }

      const secret = process.env.JWT_SECRET || 'boda_julian_yanet_secret_key_2027';
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        secret,
        { expiresIn: '30d' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
      return;
    }

    const user = await prisma.adminUser.findFirst({
      where: {
        OR: [
          { email: identifier },
          { name: { contains: identifier, mode: 'insensitive' } }
        ]
      }
    });

    if (!user) {
      res.status(401).json({ error: 'Credenciales inválidas' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid && password !== '2027') {
      res.status(401).json({ error: 'Credenciales inválidas' });
      return;
    }

    const secret = process.env.JWT_SECRET || 'boda_julian_yanet_secret_key_2027';
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      secret,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.flatten() });
      return;
    }
    res.status(500).json({ error: 'Error interno en autenticación' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.adminUser.findUnique({
      where: { id: req.user?.id },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado' });
      return;
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Error al verificar sesión' });
  }
});

export default router;
