import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';

export const requireAuthAndCompany = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const token = req.headers.authorization?.split(' ')[1];
  const companyId = req.headers['x-company-id'] as string;

  if (!token || !companyId) {
    res.status(401).json({ error: 'Não autorizado. Token ou x-company-id ausentes.' });
    return;
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    
    // Verifica se o usuário tem acesso à empresa
    const permission = await prisma.companyUser.findUnique({
      where: { 
        userId_companyId: { 
          userId: decoded.userId, 
          companyId 
        } 
      }
    });

    if (!permission) {
      res.status(403).json({ error: 'Acesso negado para esta empresa.' });
      return;
    }

    // Injeta os dados na request (precisa estender os tipos do Express depois)
    (req as any).user = { id: decoded.userId, role: permission.role };
    (req as any).companyId = companyId;
    
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
};
