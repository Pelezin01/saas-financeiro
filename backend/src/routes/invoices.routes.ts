import { Router } from 'express';
import { getInvoices, createInvoice, markAsPaid } from '../controllers/invoices.controller';
import { requireAuthAndCompany } from '../middlewares/requireAuthAndCompany';

const router = Router();

router.use(requireAuthAndCompany);

router.get('/', getInvoices);
router.post('/', createInvoice);
router.post('/:id/pay', markAsPaid);

export default router;
