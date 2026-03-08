import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

interface AuthRequest extends Request {
  user?: { id: string; role: string };
  companyId?: string;
}

export const getTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { 
        companyId: req.companyId,
        deletedAt: null // Exclui soft-deletes
      },
      include: {
        category: true,
        account: true
      },
      orderBy: { date: 'desc' }
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar transações' });
  }
};

export const createTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { 
      accountId, categoryId, type, amount, 
      date, description, status, contactName, 
      receiptUrl, notes 
    } = req.body;

    const companyId = req.companyId!;

    // Executar via transação para garantir que a transação e o saldo atualizem juntos
    const result = await prisma.$transaction(async (tx) => {
      // 1. Cria a transação
      const transaction = await tx.transaction.create({
        data: {
          companyId, accountId, categoryId, type,
          amount, date: new Date(date), description,
          status, contactName, receiptUrl, notes
        }
      });

      // 2. Se estiver paga, atualiza o saldo da conta
      if (status === 'PAID') {
        const balanceChange = type === 'INCOME' ? Number(amount) : -Number(amount);
        await tx.account.update({
          where: { id: accountId },
          data: {
            balance: { increment: balanceChange }
          }
        });
      }

      return transaction;
    });

    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar transação', details: error });
  }
};
