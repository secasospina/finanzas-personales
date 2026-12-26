const express = require('express');

const app = express();

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Ruta de salud: confirma que la API está funcionando
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
