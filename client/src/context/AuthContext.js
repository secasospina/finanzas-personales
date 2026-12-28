import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

// Da acceso a la sesión desde cualquier componente
// Ejemplo: const { user, status, login, logout } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === null) {
    throw new Error('useAuth se debe usar dentro de <AuthProvider>');
  }

  return context;
}
