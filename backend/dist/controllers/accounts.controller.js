"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAccount = exports.getAccounts = void 0;
const prisma_1 = require("../config/prisma");
const getAccounts = async (req, res) => {
    try {
        const accounts = await prisma_1.prisma.account.findMany({
            where: { companyId: req.companyId },
            orderBy: { createdAt: 'desc' }
        });
        res.json(accounts);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao buscar contas' });
    }
};
exports.getAccounts = getAccounts;
const createAccount = async (req, res) => {
    try {
        const { name, type, balance } = req.body;
        const account = await prisma_1.prisma.account.create({
            data: {
                name,
                type,
                balance: balance || 0,
                companyId: req.companyId
            }
        });
        res.status(201).json(account);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao criar conta', details: error });
    }
};
exports.createAccount = createAccount;
