import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true, // si el puerto está ocupado, avisa en vez de usar otro
    proxy: {
      // En desarrollo, todo lo que empiece por /api se reenvía a Express
      '/api': 'http://localhost:3000',
    },
  },
});
