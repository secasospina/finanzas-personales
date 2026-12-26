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
