const { Router } = require('express');

const authService = require('../services/auth.service');
const requireAuth = require('../middlewares/requireAuth');
const {
  AUTH_COOKIE_NAME,
  authCookieOptions,
  baseCookieOptions,
} = require('../utils/authCookie');

const router = Router();

// POST /api/auth/register: crea una cuenta nueva
router.post('/register', async (req, res) => {
  const user = await authService.register(req.body);
  res.status(201).json({ user });
});

// POST /api/auth/login: verifica las credenciales y guarda el token en una cookie
router.post('/login', async (req, res) => {
  const { user, token } = await authService.login(req.body);

  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions(token));
  res.json({ user }); // el token no va en el cuerpo: solo en la cookie
});

// POST /api/auth/logout: cierra la sesión borrando la cookie
router.post('/logout', (req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, baseCookieOptions());
  res.status(204).end();
});

// GET /api/auth/me: datos del usuario que inició sesión (ruta protegida)
router.get('/me', requireAuth, async (req, res) => {
  const user = await authService.getCurrentUser(req.userId);
  res.json({ user });
});

module.exports = router;
