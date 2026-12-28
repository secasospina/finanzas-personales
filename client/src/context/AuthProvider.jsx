import { useEffect, useState } from 'react';

import * as authService from '../services/auth.js';
import { AuthContext } from './AuthContext.js';

// Guarda quién inició sesión y lo comparte con toda la app
function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null: nadie ha iniciado sesión

  // Estado de la consulta inicial de la sesión: "loading", "ready" o "error"
  const [status, setStatus] = useState('loading');

  // Al abrir o recargar la app, pregunta a la API si la cookie sigue activa
  useEffect(() => {
    let isCancelled = false;

    async function restoreSession() {
      try {
        const currentUser = await authService.getCurrentUser();
        if (isCancelled) return;

        setUser(currentUser);
        setStatus('ready');
      } catch {
        if (!isCancelled) setStatus('error');
      }
    }

    restoreSession();

    // Limpieza: ignora la respuesta si el componente ya no está en pantalla
    return () => {
      isCancelled = true;
    };
  }, []);

  async function login(credentials) {
    setUser(await authService.login(credentials));
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  return <AuthContext value={{ user, status, login, logout }}>{children}</AuthContext>;
}

export default AuthProvider;
