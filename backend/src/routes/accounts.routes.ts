import { Router } from 'express';
import { getAccounts, createAccount } from '../controllers/accounts.controller';
import { requireAuthAndCompany } from '../middlewares/requireAuthAndCompany';

const router = Router();

router.use(requireAuthAndCompany); // Protege todas as rotas de contas

router.get('/', getAccounts);
router.post('/', createAccount);

export default router;
