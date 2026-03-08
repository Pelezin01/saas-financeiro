"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = require("../controllers/dashboard.controller");
const requireAuthAndCompany_1 = require("../middlewares/requireAuthAndCompany");
const router = (0, express_1.Router)();
router.use(requireAuthAndCompany_1.requireAuthAndCompany);
router.get('/summary', dashboard_controller_1.getDashboardSummary);
exports.default = router;
