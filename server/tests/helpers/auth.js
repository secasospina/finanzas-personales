const request = require('supertest');

const app = require('../../src/app');

// Registra un usuario, inicia sesión y devuelve un agente con la cookie guardada
async function createLoggedInAgent(email = 'sebastian@example.com') {
  const agent = request.agent(app);
  const credentials = { name: 'Usuario de prueba', email, password: 'clave-segura-123' };

  await agent.post('/api/auth/register').send(credentials).expect(201);
  await agent.post('/api/auth/login').send(credentials).expect(200);

  return agent;
}

module.exports = { createLoggedInAgent };
