const express = require('express');

const routes = require('./routes');

const app = express();

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Todas las rutas de la API empiezan con /api
app.use('/api', routes);

module.exports = app;
