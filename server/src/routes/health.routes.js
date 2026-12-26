const { Router } = require('express');

const router = Router();

// GET /api/health: confirma que la API está funcionando
router.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;
