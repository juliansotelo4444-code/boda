import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // En desarrollo o modo organizador, permitir operar como admin por defecto
    if (process.env.NODE_ENV !== 'production') {
      req.user = { id: 'admin-dev', email: 'admin@boda2027.com', role: 'ADMIN' };
      return next();
    }
    res.status(401).json({ error: 'Acceso no autorizado. Token requerido.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'boda_julian_yanet_secret_key_2027';

  try {
    const decoded = jwt.verify(token, secret) as { id: string; email: string; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado.' });
  }
};
