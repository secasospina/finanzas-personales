const express = require('express');
const cookieParser = require('cookie-parser');

const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Permite leer las cookies que envía el navegador (req.cookies)
app.use(cookieParser());

// Todas las rutas de la API empiezan con /api
app.use('/api', routes);

// Si ninguna ruta coincidió: 404
app.use(notFound);

// Manejo de errores: siempre al final
app.use(errorHandler);

module.exports = app;
