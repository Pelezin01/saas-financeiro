"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const accounts_controller_1 = require("../controllers/accounts.controller");
const requireAuthAndCompany_1 = require("../middlewares/requireAuthAndCompany");
const router = (0, express_1.Router)();
router.use(requireAuthAndCompany_1.requireAuthAndCompany); // Protege todas as rotas de contas
router.get('/', accounts_controller_1.getAccounts);
router.post('/', accounts_controller_1.createAccount);
exports.default = router;
