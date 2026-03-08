import { PrismaClient } from '@prisma/client';

// Instância compartilhada do Prisma Client para o banco de dados
export const prisma = new PrismaClient();
