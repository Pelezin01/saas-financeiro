"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
// Instância compartilhada do Prisma Client para o banco de dados
exports.prisma = new client_1.PrismaClient();
