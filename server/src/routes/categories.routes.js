const { Router } = require('express');

const requireAuth = require('../middlewares/requireAuth');
const categoriesService = require('../services/categories.service');

const router = Router();

// Todas las rutas de este archivo exigen sesión iniciada
router.use(requireAuth);

// GET /api/categories: mis categorías de gasto
router.get('/', async (req, res) => {
  const categories = await categoriesService.list(req.userId);
  res.json({ categories });
});

// POST /api/categories: crea una categoría
router.post('/', async (req, res) => {
  const category = await categoriesService.create(req.userId, req.body);
  res.status(201).json({ category });
});

// PATCH /api/categories/:id: edita o desactiva una categoría (incluidas las por defecto)
router.patch('/:id', async (req, res) => {
  const category = await categoriesService.update(req.userId, req.params.id, req.body);
  res.json({ category });
});

// DELETE /api/categories/:id: borra una categoría (borrado suave)
router.delete('/:id', async (req, res) => {
  await categoriesService.remove(req.userId, req.params.id);
  res.status(204).end();
});

module.exports = router;
