import { Navigate, Route, Routes } from 'react-router';

import CenteredLayout from './components/CenteredLayout/CenteredLayout.jsx';
import Layout from './components/Layout/Layout.jsx';
import CategoriesPage from './pages/CategoriesPage.jsx';
import IncomeSourcesPage from './pages/IncomeSourcesPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SummaryPage from './pages/SummaryPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';

function App() {
  return (
    <Routes>
      {/* La dirección principal lleva al resumen */}
      <Route path="/" element={<Navigate to="/resumen" replace />} />

      {/* Pantallas sin menú: una tarjeta centrada */}
      <Route element={<CenteredLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />

        {/* Cualquier otra dirección */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Pantallas con menú: comparten el Layout */}
      <Route element={<Layout />}>
        <Route path="/resumen" element={<SummaryPage />} />
        <Route path="/movimientos" element={<TransactionsPage />} />
        <Route path="/fuentes" element={<IncomeSourcesPage />} />
        <Route path="/categorias" element={<CategoriesPage />} />
      </Route>
    </Routes>
  );
}

export default App;
