import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './lib/install';
import './styles.css';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  // When a new version takes over, reload once so nobody keeps running a stale mix of old and new files.
  const hadController = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; window.location.reload(); } });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Count one anonymous visit per browser session (production only, ignored if it fails or offline).
if (import.meta.env.PROD && navigator.onLine) {
  try { if (!sessionStorage.getItem('xmas27:v')) { sessionStorage.setItem('xmas27:v', '1'); fetch('/api/visit', { method: 'POST', keepalive: true }).catch(() => {}); } } catch {}
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
