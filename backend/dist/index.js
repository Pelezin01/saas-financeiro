"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const accounts_routes_1 = __importDefault(require("./routes/accounts.routes"));
const categories_routes_1 = __importDefault(require("./routes/categories.routes"));
const transactions_routes_1 = __importDefault(require("./routes/transactions.routes"));
const invoices_routes_1 = __importDefault(require("./routes/invoices.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});
app.use('/api/auth', auth_routes_1.default);
app.use('/api/accounts', accounts_routes_1.default);
app.use('/api/categories', categories_routes_1.default);
app.use('/api/transactions', transactions_routes_1.default);
app.use('/api/invoices', invoices_routes_1.default);
app.use('/api/dashboard', dashboard_routes_1.default);
const PORT = process.env.PORT || 3333;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
