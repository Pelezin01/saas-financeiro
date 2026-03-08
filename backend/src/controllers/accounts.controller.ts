import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

interface AuthRequest extends Request {
  user?: { id: string; role: string };
  companyId?: string;
}

export const getAccounts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const accounts = await prisma.account.findMany({
      where: { companyId: req.companyId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar contas' });
  }
};

export const createAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, type, balance } = req.body;
    const account = await prisma.account.create({
      data: {
        name,
        type,
        balance: balance || 0,
        companyId: req.companyId!
      }
    });
    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar conta', details: error });
  }
};
