import { useState } from 'react';

import * as authService from '../services/auth.js';
import { AuthContext } from './AuthContext.js';

// Guarda quién inició sesión y lo comparte con toda la app
function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null: nadie ha iniciado sesión

  async function login(credentials) {
    setUser(await authService.login(credentials));
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  return <AuthContext value={{ user, login, logout }}>{children}</AuthContext>;
}

export default AuthProvider;
