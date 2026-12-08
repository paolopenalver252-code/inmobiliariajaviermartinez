import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { I18nProvider } from './i18n/I18nProvider';
import './index.css';

// Tras un nuevo despliegue, una pestaña abierta con la versión anterior pide trozos de JS que ya no existen
// y la página que se abre no carga. En ese caso se recarga una vez para coger la versión nueva.
window.addEventListener('vite:preloadError', (event) => {
  const KEY = 'jm-recarga-version';
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 10_000) return; // ya se recargó hace un momento: evita bucles
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* sin almacenamiento: se recarga igualmente */
  }
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </I18nProvider>
  </StrictMode>,
);
