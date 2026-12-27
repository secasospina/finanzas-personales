const { Router } = require('express');

const requireAuth = require('../middlewares/requireAuth');
const summaryService = require('../services/summary.service');

const router = Router();

router.use(requireAuth);

// GET /api/summary?month=AAAA-MM: resumen del mes (por defecto, el actual)
router.get('/', async (req, res) => {
  const summary = await summaryService.getMonthlySummary(req.userId, { month: req.query.month });
  res.json({ summary });
});

module.exports = router;
