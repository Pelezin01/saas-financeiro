import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, companyName } = req.body;

    // Verificar se o usuário já existe
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Usuário já existe com este email.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Criar o usuário e a empresa via Transaction do Prisma para garantir consistência
    const data = await prisma.$transaction(async (tx) => {
      // 1. Cria usuário
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
        },
      });

      // 2. Cria empresa
      const company = await tx.company.create({
        data: {
          name: companyName,
        },
      });

      // 3. Associa Usuário à Empresa como ADMIN
      const companyUser = await tx.companyUser.create({
        data: {
          userId: user.id,
          companyId: company.id,
          role: 'ADMIN',
        },
      });

      // 4. Cria conta padrão e categorias iniciais
      const account = await tx.account.create({
        data: {
          name: 'Conta Corrente',
          type: 'CASH',
          companyId: company.id,
        }
      });

      await tx.category.createMany({
         data: [
           { name: 'Vendas', type: 'INCOME', companyId: company.id },
           { name: 'Serviços', type: 'INCOME', companyId: company.id },
           { name: 'Despesas Gerais', type: 'EXPENSE', companyId: company.id },
           { name: 'Marketing', type: 'EXPENSE', companyId: company.id },
           { name: 'Salários', type: 'EXPENSE', companyId: company.id },
         ]
      });

      return { user, company };
    });

    const token = jwt.sign(
      { userId: data.user.id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Usuário e empresa criados com sucesso!',
      user: { id: data.user.id, name: data.user.name, email: data.user.email },
      company: data.company,
      token,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { companies: { include: { company: true } } }
    });

    if (!user) {
      res.status(401).json({ error: 'Credenciais inválidas.' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Credenciais inválidas.' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: { id: user.id, name: user.name, email: user.email },
      companies: user.companies.map(cu => ({ id: cu.company.id, name: cu.company.name, role: cu.role })),
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Erro interno do servidor.' });
  }
};
