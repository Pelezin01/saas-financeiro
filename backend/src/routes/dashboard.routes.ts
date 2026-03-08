import { Router } from 'express';
import { getDashboardSummary } from '../controllers/dashboard.controller';
import { requireAuthAndCompany } from '../middlewares/requireAuthAndCompany';

const router = Router();

router.use(requireAuthAndCompany);

router.get('/summary', getDashboardSummary);

export default router;
