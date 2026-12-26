const request = require('supertest');

const app = require('../src/app');

describe('GET /api/health', () => {
  it('responde 200 con status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('Manejo de errores', () => {
  it('responde 404 en JSON cuando la ruta no existe', async () => {
    const res = await request(app).get('/api/no-existe');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Ruta no encontrada: GET /api/no-existe' });
  });

  it('responde 400 cuando el JSON del cuerpo está mal escrito', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{mal escrito');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El cuerpo de la petición no es un JSON válido' });
  });
});
