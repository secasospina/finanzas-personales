const { Router } = require('express');

const authService = require('../services/auth.service');

const router = Router();

// POST /api/auth/register: crea una cuenta nueva
router.post('/register', async (req, res) => {
  const user = await authService.register(req.body);
  res.status(201).json({ user });
});

module.exports = router;
