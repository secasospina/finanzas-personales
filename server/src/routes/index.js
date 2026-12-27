const { Router } = require('express');

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const incomeSourcesRoutes = require('./incomeSources.routes');
const categoriesRoutes = require('./categories.routes');
const transactionsRoutes = require('./transactions.routes');
const goalsRoutes = require('./goals.routes');
const summaryRoutes = require('./summary.routes');

const router = Router();

// Enrutador principal: reúne todas las rutas de la API
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/income-sources', incomeSourcesRoutes);
router.use('/categories', categoriesRoutes);
router.use('/transactions', transactionsRoutes);
router.use('/goals', goalsRoutes);
router.use('/summary', summaryRoutes);

module.exports = router;
