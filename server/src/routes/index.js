const { Router } = require('express');

const healthRoutes = require('./health.routes');

const router = Router();

// Enrutador principal: reúne todas las rutas de la API
router.use('/health', healthRoutes);

module.exports = router;
