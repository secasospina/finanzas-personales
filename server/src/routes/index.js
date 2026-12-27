const { Router } = require('express');

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const incomeSourcesRoutes = require('./incomeSources.routes');

const router = Router();

// Enrutador principal: reúne todas las rutas de la API
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/income-sources', incomeSourcesRoutes);

module.exports = router;
