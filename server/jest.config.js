// Configuración de Jest
module.exports = {
  testEnvironment: 'node',
  // Se ejecuta antes de cargar cada archivo de pruebas
  setupFiles: ['<rootDir>/tests/setup.js'],
};
