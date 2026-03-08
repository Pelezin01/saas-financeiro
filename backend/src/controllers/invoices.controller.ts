import { Request, Response } from 'express';
import { prisma } from '../config/prisma';

interface AuthRequest extends Request {
  user?: { id: string; role: string };
  companyId?: string;
}

export const getInvoices = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const invoices = await prisma.invoice.findMany({
      where: { companyId: req.companyId },
      orderBy: { dueDate: 'asc' }
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar faturas' });
  }
};

export const createInvoice = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, amount, dueDate, description, contactName } = req.body;
    const invoice = await prisma.invoice.create({
      data: {
        type,
        amount,
        dueDate: new Date(dueDate),
        description,
        contactName,
        companyId: req.companyId!
      }
    });
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar fatura', details: error });
  }
};

export const markAsPaid = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { accountId, categoryId } = req.body; // Necessário para criar a transação real

    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice || invoice.companyId !== req.companyId) {
       res.status(404).json({ error: 'Fatura não encontrada' });
       return;
    }

    const result = await prisma.$transaction(async (tx) => {
      // 1. Atualizar fatura
      const updatedInvoice = await tx.invoice.update({
        where: { id },
        data: { status: 'PAID' }
      });

      // 2. Criar transação real no fluxo de caixa
      const transaction = await tx.transaction.create({
        data: {
          companyId: req.companyId!,
          accountId,
          categoryId,
          type: invoice.type,
          amount: invoice.amount,
          date: new Date(),
          description: `Pagamento: ${invoice.description}`,
          status: 'PAID',
          contactName: invoice.contactName
        }
      });

      // 3. Atualizar saldo da conta
      const balanceChange = invoice.type === 'INCOME' ? Number(invoice.amount) : -Number(invoice.amount);
      await tx.account.update({
        where: { id: accountId },
        data: { balance: { increment: balanceChange } }
      });

      return { invoice: updatedInvoice, transaction };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao dar baixa na fatura', details: error });
  }
};
