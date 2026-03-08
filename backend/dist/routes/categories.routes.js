"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const categories_controller_1 = require("../controllers/categories.controller");
const requireAuthAndCompany_1 = require("../middlewares/requireAuthAndCompany");
const router = (0, express_1.Router)();
router.use(requireAuthAndCompany_1.requireAuthAndCompany); // Protege todas as rotas
router.get('/', categories_controller_1.getCategories);
router.post('/', categories_controller_1.createCategory);
exports.default = router;
