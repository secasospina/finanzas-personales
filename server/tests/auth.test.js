const request = require('supertest');

const app = require('../src/app');
const { pool, resetDatabase, closeDatabase } = require('./helpers/db');

const validUser = {
  name: 'Sebastián',
  email: 'sebastian@example.com',
  password: 'clave-segura-123',
};

function registerUser(data) {
  return request(app).post('/api/auth/register').send(data);
}

beforeEach(resetDatabase);
afterAll(closeDatabase);

describe('POST /api/auth/register', () => {
  it('crea la cuenta y responde 201 con el usuario', async () => {
    const res = await registerUser({ ...validUser, email: '  Sebastian@Example.COM ' });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Sebastián',
      email: 'sebastian@example.com',
    });
    expect(res.body.user.id).toEqual(expect.any(String));
  });

  it('nunca devuelve la contraseña ni su cifrado', async () => {
    const res = await registerUser(validUser);

    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body.user).not.toHaveProperty('password_hash');
    expect(JSON.stringify(res.body)).not.toContain(validUser.password);
  });

  it('guarda la contraseña cifrada, no en texto plano', async () => {
    await registerUser(validUser);

    const { rows } = await pool.query('SELECT password_hash FROM users WHERE email = $1', [
      validUser.email,
    ]);

    expect(rows[0].password_hash).not.toBe(validUser.password);
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/); // formato de bcrypt
  });

  it('crea las metas 50/30/20 por defecto', async () => {
    const res = await registerUser(validUser);

    const { rows } = await pool.query(
      'SELECT needs_pct, wants_pct, savings_pct FROM goals WHERE user_id = $1',
      [res.body.user.id]
    );

    expect(rows).toEqual([{ needs_pct: 50, wants_pct: 30, savings_pct: 20 }]);
  });

  it('responde 409 si el correo ya existe, sin importar mayúsculas', async () => {
    await registerUser(validUser);
    const res = await registerUser({ ...validUser, email: 'SEBASTIAN@example.com' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'Ya existe una cuenta con ese correo' });
  });

  it('responde 400 si el correo no tiene un formato válido', async () => {
    const res = await registerUser({ ...validUser, email: 'sebastian@gmail' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El correo no tiene un formato válido' });
  });

  it('responde 400 si la contraseña es muy corta', async () => {
    const res = await registerUser({ ...validUser, password: '123' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'La contraseña debe tener al menos 8 caracteres' });
  });

  it('no crea nada si los datos son inválidos', async () => {
    await registerUser({ ...validUser, password: '123' });

    const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM users');
    expect(rows[0].total).toBe(0);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => registerUser(validUser));

  function login(data) {
    return request(app).post('/api/auth/login').send(data);
  }

  it('responde 200 con el usuario y guarda el token en una cookie segura', async () => {
    const res = await login({ email: 'SEBASTIAN@example.com', password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ name: 'Sebastián', email: validUser.email });

    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
  });

  it('no devuelve el token ni la contraseña en el cuerpo', async () => {
    const res = await login({ email: validUser.email, password: validUser.password });

    expect(res.body).not.toHaveProperty('token');
    expect(res.body.user).not.toHaveProperty('password_hash');
  });

  it('responde 401 con mensaje genérico si la contraseña es incorrecta', async () => {
    const res = await login({ email: validUser.email, password: 'otra-clave-123' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Correo o contraseña incorrectos' });
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('responde el mismo 401 si el correo no existe', async () => {
    const res = await login({ email: 'nadie@example.com', password: validUser.password });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Correo o contraseña incorrectos' });
  });

  it('responde 400 si falta la contraseña', async () => {
    const res = await login({ email: validUser.email });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'La contraseña es obligatoria' });
  });
});

describe('GET /api/auth/me (ruta protegida)', () => {
  it('responde 401 si no hay sesión', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Debes iniciar sesión' });
  });

  it('devuelve el usuario cuando hay sesión', async () => {
    const agent = request.agent(app); // guarda las cookies como un navegador
    await agent.post('/api/auth/register').send(validUser);
    await agent.post('/api/auth/login').send(validUser);

    const res = await agent.get('/api/auth/me');

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ name: 'Sebastián', email: validUser.email });
    expect(res.body.user).not.toHaveProperty('password_hash');
  });

  it('rechaza un token falso', async () => {
    const res = await request(app).get('/api/auth/me').set('Cookie', 'token=token-falso');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Sesión inválida, inicia sesión de nuevo' });
  });
});

describe('POST /api/auth/logout', () => {
  it('borra la cookie y la sesión deja de funcionar', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(validUser);
    await agent.post('/api/auth/login').send(validUser);

    const res = await agent.post('/api/auth/logout');
    expect(res.status).toBe(204);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
  });
});
