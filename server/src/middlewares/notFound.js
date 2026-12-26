// Responde 404 cuando ninguna ruta coincide con la petición
function notFound(req, res) {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = notFound;
