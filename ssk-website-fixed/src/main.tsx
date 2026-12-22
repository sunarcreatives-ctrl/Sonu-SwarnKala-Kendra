import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Reset link that landed on the wrong page: forward it to the admin screen
if (window.location.hash.includes('type=recovery') && window.location.pathname !== '/admin') {
  window.location.replace(`/admin${window.location.hash}`);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
