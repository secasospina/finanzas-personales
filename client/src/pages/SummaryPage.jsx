import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import Alert from '../components/Alert/Alert.jsx';
import BalanceCard from '../components/BalanceCard/BalanceCard.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import GoalsForm from '../components/GoalsForm/GoalsForm.jsx';
import GroupMeter from '../components/GroupMeter/GroupMeter.jsx';
import MonthPicker from '../components/MonthPicker/MonthPicker.jsx';
import { updateGoals } from '../services/goals.js';
import { getSummary } from '../services/summary.js';
import { getMonth, getToday } from '../utils/dates.js';
import { formatMoney, formatPercent } from '../utils/money.js';
import listStyles from './ListPage.module.css';
import styles from './SummaryPage.module.css';

function SummaryPage() {
  const [month, setMonth] = useState(() => getMonth(getToday()));
  const [summary, setSummary] = useState(null); // null: todavía no ha llegado
  const [error, setError] = useState('');
  const [isGoalsFormOpen, setIsGoalsFormOpen] = useState(false);

  // El resumen se pide de nuevo cada vez que cambia el mes
  useEffect(() => {
    let isCancelled = false;

    async function loadSummary() {
      try {
        const data = await getSummary(month);
        if (!isCancelled) setSummary(data);
      } catch (err) {
        if (!isCancelled) setError(err.message);
      }
    }

    loadSummary();

    return () => {
      isCancelled = true;
    };
  }, [month]);

  function changeMonth(newMonth) {
    setSummary(null);
    setError('');
    setIsGoalsFormOpen(false);
    setMonth(newMonth);
  }

  // Guarda las metas y pide el resumen otra vez, porque la API recalcula los montos
  async function handleSaveGoals(goals) {
    await updateGoals(goals);
    const data = await getSummary(month);

    // Si el mes cambió mientras se guardaba, este resumen ya no es el que se muestra
    setSummary((current) => (current?.month === data.month ? data : current));
    setIsGoalsFormOpen(false);
  }

  function renderGoalsForm() {
    // De la lista de grupos a { needs: 50, wants: 30, savings: 20 }
    const initialGoals = Object.fromEntries(
      summary.groups.map(({ group, goal_pct: goalPct }) => [group, goalPct]),
    );

    return (
      <Card>
        <GoalsForm
          initialGoals={initialGoals}
          onSubmit={handleSaveGoals}
          onCancel={() => setIsGoalsFormOpen(false)}
        />
      </Card>
    );
  }

  function renderGroups() {
    const hasIncome = summary.income_total > 0;

    if (!hasIncome && summary.expense_total === 0) {
      return (
        <p>
          No hay movimientos en este mes. Regístralos en{' '}
          <Link to="/movimientos">Movimientos</Link>.
        </p>
      );
    }

    // Las metas son un porcentaje de los ingresos: sin ingresos no se pueden calcular
    if (!hasIncome) {
      return (
        <p>
          Aún no tienes ingresos en este mes. Registra uno en{' '}
          <Link to="/movimientos">Movimientos</Link> para ver tus metas.
        </p>
      );
    }

    return (
      <Card>
        <section className={styles.groups}>
          <h2>Tus gastos frente a tus metas</h2>
          {summary.groups.map((group) => (
            <GroupMeter key={group.group} data={group} />
          ))}
          <p className={styles.fixed}>
            Tus gastos fijos suman <strong>{formatMoney(summary.fixed_total)}</strong>, el{' '}
            {formatPercent(summary.fixed_pct)} de tus ingresos.
          </p>
        </section>
      </Card>
    );
  }

  return (
    <div className={listStyles.page}>
      <h1>Resumen</h1>
      <MonthPicker month={month} onChange={changeMonth} />

      {error && <Alert>{error}</Alert>}
      {!summary && !error && <p role="status">Cargando…</p>}

      {summary && (
        <>
          <BalanceCard summary={summary} />
          {isGoalsFormOpen ? (
            renderGoalsForm()
          ) : (
            <>
              {renderGroups()}
              <Button variant="secondary" onClick={() => setIsGoalsFormOpen(true)}>
                Cambiar metas
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default SummaryPage;
