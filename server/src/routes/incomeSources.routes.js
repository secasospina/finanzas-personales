const { Router } = require('express');

const requireAuth = require('../middlewares/requireAuth');
const incomeSourcesService = require('../services/incomeSources.service');

const router = Router();

// Todas las rutas de este archivo exigen sesión iniciada
router.use(requireAuth);

// GET /api/income-sources: mis fuentes de ingreso
router.get('/', async (req, res) => {
  const incomeSources = await incomeSourcesService.list(req.userId);
  res.json({ incomeSources });
});

// POST /api/income-sources: crea una fuente
router.post('/', async (req, res) => {
  const incomeSource = await incomeSourcesService.create(req.userId, req.body);
  res.status(201).json({ incomeSource });
});

// PATCH /api/income-sources/:id: edita o desactiva una fuente
router.patch('/:id', async (req, res) => {
  const incomeSource = await incomeSourcesService.update(req.userId, req.params.id, req.body);
  res.json({ incomeSource });
});

// DELETE /api/income-sources/:id: borra una fuente (borrado suave)
router.delete('/:id', async (req, res) => {
  await incomeSourcesService.remove(req.userId, req.params.id);
  res.status(204).end();
});

module.exports = router;
