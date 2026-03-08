import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

interface AuthRequest extends Request {
  user?: { id: string; role: string };
  companyId?: string;
}

export const getDashboardSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const companyId = req.companyId!;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Saldo Total
    const accounts = await prisma.account.findMany({ where: { companyId } });
    const totalBalance = accounts.reduce((acc, curr) => acc + Number(curr.balance), 0);

    // Entradas do Mês (Pagos)
    const incomeTransactions = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: {
        companyId,
        type: 'INCOME',
        status: 'PAID',
        date: { gte: startOfMonth, lte: endOfMonth }
      }
    });

    // Saídas do Mês (Pagos)
    const expenseTransactions = await prisma.transaction.aggregate({
      _sum: { amount: true },
      where: {
        companyId,
        type: 'EXPENSE',
        status: 'PAID',
        date: { gte: startOfMonth, lte: endOfMonth }
      }
    });

    const monthlyIncome = Number(incomeTransactions._sum.amount || 0);
    const monthlyExpense = Number(expenseTransactions._sum.amount || 0);

    res.json({
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      monthlyProfit: monthlyIncome - monthlyExpense
    });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar dashboard' });
  }
};
