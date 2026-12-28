import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from '../context/AuthContext.js';

// Pantallas para quien no ha iniciado sesión (login y registro).
// Con sesión, lleva a la pantalla que quería ver o al resumen
function GuestRoute() {
  const { user } = useAuth();
  const { state } = useLocation();

  if (user) return <Navigate to={state?.from ?? '/resumen'} replace />;

  return <Outlet />;
}

export default GuestRoute;
