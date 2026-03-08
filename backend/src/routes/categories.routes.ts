import { Router } from 'express';
import { getCategories, createCategory } from '../controllers/categories.controller';
import { requireAuthAndCompany } from '../middlewares/requireAuthAndCompany';

const router = Router();

router.use(requireAuthAndCompany); // Protege todas as rotas

router.get('/', getCategories);
router.post('/', createCategory);

export default router;
