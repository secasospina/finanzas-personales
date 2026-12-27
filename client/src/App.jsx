import { useEffect, useState } from 'react';

// Mensaje que se muestra según el estado de la conexión
const MESSAGES = {
  loading: 'Conectando con el servidor…',
  connected: 'Conectado con el servidor',
  error: 'No hay conexión con el servidor',
};

function App() {
  const [status, setStatus] = useState('loading');

  // Al cargar la página, pregunta a la API si está funcionando
  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal });

        // fetch no falla con respuestas 4xx o 5xx: hay que revisar response.ok
        setStatus(response.ok ? 'connected' : 'error');
      } catch (error) {
        // Cancelar la petición no es un error de conexión
        if (error.name !== 'AbortError') setStatus('error');
      }
    }

    checkHealth();

    // Limpieza: cancela la petición si el componente se desmonta
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>Finanzas personales</h1>
      <p role="status">{MESSAGES[status]}</p>
    </main>
  );
}

export default App;
