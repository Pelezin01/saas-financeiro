import { Router } from 'express';
import { getTransactions, createTransaction } from '../controllers/transactions.controller';
import { requireAuthAndCompany } from '../middlewares/requireAuthAndCompany';

const router = Router();

router.use(requireAuthAndCompany);

router.get('/', getTransactions);
router.post('/', createTransaction);

export default router;
