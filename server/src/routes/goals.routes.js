const { Router } = require('express');

const requireAuth = require('../middlewares/requireAuth');
const goalsService = require('../services/goals.service');

const router = Router();

router.use(requireAuth);

// GET /api/goals: mis metas de porcentaje
router.get('/', async (req, res) => {
  const goals = await goalsService.get(req.userId);
  res.json({ goals });
});

// PUT /api/goals: reemplaza mis metas (los tres porcentajes deben sumar 100)
router.put('/', async (req, res) => {
  const goals = await goalsService.update(req.userId, req.body);
  res.json({ goals });
});

module.exports = router;
