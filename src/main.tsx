import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';

// ── Global 403 interceptor ────────────────────────────────────────────────────
// If any API call returns 403 (session expired / not authorised),
// clear stored credentials and redirect to the login page.
const _origFetch = window.fetch.bind(window);
window.fetch = async (...args) => {
  const response = await _origFetch(...args);
  if (response.status === 403) {
    const cloned = response.clone();
    try {
      const data = await cloned.json();
      const msg: string = data?.message || '';
      if (
        msg.toLowerCase().includes('session') ||
        msg.toLowerCase().includes('authentication') ||
        msg.toLowerCase().includes('login') ||
        msg.toLowerCase().includes('access denied')
      ) {
        localStorage.removeItem('sessionId');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    } catch {
      // If JSON parse fails just return original response
    }
  }
  return response;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
