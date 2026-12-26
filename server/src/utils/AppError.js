// Error esperado de la aplicación, con su código HTTP
// Ejemplo: throw new AppError(400, 'El correo es obligatorio');
class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
