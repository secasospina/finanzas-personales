import { Navigate, Route, Routes } from 'react-router';

import Alert from './components/Alert/Alert.jsx';
import Button from './components/Button/Button.jsx';
import CenteredLayout from './components/CenteredLayout/CenteredLayout.jsx';
import Layout from './components/Layout/Layout.jsx';
import { useAuth } from './context/AuthContext.js';
import CategoriesPage from './pages/CategoriesPage.jsx';
import IncomeSourcesPage from './pages/IncomeSourcesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SummaryPage from './pages/SummaryPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import GuestRoute from './routes/GuestRoute.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import styles from './App.module.css';

function App() {
  const { status } = useAuth();

  // Todavía no se sabe si hay sesión: evita mostrar el login por un instante
  if (status === 'loading') {
    return (
      <CenteredLayout>
        <p role="status">Cargando…</p>
      </CenteredLayout>
    );
  }

  if (status === 'error') {
    return (
      <CenteredLayout>
        <div className={styles.error}>
          <Alert>No pudimos conectar con el servidor. Intenta de nuevo.</Alert>
          <Button onClick={() => window.location.reload()}>Reintentar</Button>
        </div>
      </CenteredLayout>
    );
  }

  return (
    <Routes>
      {/* La dirección principal lleva al resumen */}
      <Route path="/" element={<Navigate to="/resumen" replace />} />

      {/* Solo sin sesión */}
      <Route element={<GuestRoute />}>
        <Route element={<CenteredLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* Solo con sesión: comparten el menú del Layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/resumen" element={<SummaryPage />} />
          <Route path="/movimientos" element={<TransactionsPage />} />
          <Route path="/fuentes" element={<IncomeSourcesPage />} />
          <Route path="/categorias" element={<CategoriesPage />} />
        </Route>
      </Route>

      {/* Cualquier otra dirección */}
      <Route element={<CenteredLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
