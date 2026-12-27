const { Router } = require('express');

const requireAuth = require('../middlewares/requireAuth');
const transactionsService = require('../services/transactions.service');

const router = Router();

// Todas las rutas de este archivo exigen sesión iniciada
router.use(requireAuth);

// GET /api/transactions?month=AAAA-MM: movimientos del mes (por defecto, el actual)
router.get('/', async (req, res) => {
  const result = await transactionsService.list(req.userId, { month: req.query.month });
  res.json(result);
});

// GET /api/transactions/export?month=AAAA-MM: descarga los movimientos en CSV (sin mes, todos)
router.get('/export', async (req, res) => {
  const { filename, content } = await transactionsService.exportCsv(req.userId, {
    month: req.query.month,
  });

  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(content);
});

// POST /api/transactions: registra un ingreso o un egreso
router.post('/', async (req, res) => {
  const transaction = await transactionsService.create(req.userId, req.body);
  res.status(201).json({ transaction });
});

// PATCH /api/transactions/:id: edita un movimiento
router.patch('/:id', async (req, res) => {
  const transaction = await transactionsService.update(req.userId, req.params.id, req.body);
  res.json({ transaction });
});

// DELETE /api/transactions/:id: borra un movimiento (borrado suave)
router.delete('/:id', async (req, res) => {
  await transactionsService.remove(req.userId, req.params.id);
  res.status(204).end();
});

module.exports = router;
