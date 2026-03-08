"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuthAndCompany = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../config/prisma");
const requireAuthAndCompany = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    const companyId = req.headers['x-company-id'];
    if (!token || !companyId) {
        res.status(401).json({ error: 'Não autorizado. Token ou x-company-id ausentes.' });
        return;
    }
    try {
        const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        // Verifica se o usuário tem acesso à empresa
        const permission = await prisma_1.prisma.companyUser.findUnique({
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
        req.user = { id: decoded.userId, role: permission.role };
        req.companyId = companyId;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
};
exports.requireAuthAndCompany = requireAuthAndCompany;
