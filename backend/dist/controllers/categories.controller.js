"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCategory = exports.getCategories = void 0;
const prisma_1 = require("../config/prisma");
const getCategories = async (req, res) => {
    try {
        const categories = await prisma_1.prisma.category.findMany({
            where: { companyId: req.companyId },
            orderBy: { name: 'asc' }
        });
        res.json(categories);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao buscar categorias' });
    }
};
exports.getCategories = getCategories;
const createCategory = async (req, res) => {
    try {
        const { name, type } = req.body;
        const category = await prisma_1.prisma.category.create({
            data: {
                name,
                type, // 'INCOME' ou 'EXPENSE'
                companyId: req.companyId
            }
        });
        res.status(201).json(category);
    }
    catch (error) {
        res.status(500).json({ error: 'Erro ao criar categoria', details: error });
    }
};
exports.createCategory = createCategory;
