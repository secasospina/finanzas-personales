import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from '../context/AuthContext.js';

// Solo deja pasar a quien inició sesión; a los demás los lleva a /login
function ProtectedRoute() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  // "from" recuerda qué pantalla quería ver, para volver a ella después de entrar
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;

  return <Outlet />;
}

export default ProtectedRoute;
