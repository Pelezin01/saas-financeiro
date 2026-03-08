"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardSummary = void 0;
const prisma_1 = require("../config/prisma");
const getDashboardSummary = async (req, res) => {
    try {
        const companyId = req.companyId;
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        // Saldo Total
        const accounts = await prisma_1.prisma.account.findMany({ where: { companyId } });
        const totalBalance = accounts.reduce((acc, curr) => acc + Number(curr.balance), 0);
        // Entradas do Mês (Pagos)
        const incomeTransactions = await prisma_1.prisma.transaction.aggregate({
            _sum: { amount: true },
            where: {
                companyId,
                type: 'INCOME',
                status: 'PAID',
                date: { gte: startOfMonth, lte: endOfMonth }
            }
        });
        // Saídas do Mês (Pagos)
        const expenseTransactions = await prisma_1.prisma.transaction.aggregate({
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
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao buscar dashboard' });
    }
};
exports.getDashboardSummary = getDashboardSummary;
