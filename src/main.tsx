import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './styles-app.css';
import './styles-redesign.css';
import App from './App';

// Scroll-reveal elements start hidden only when JS enhancement is available.
// Without this class (or with reduced motion) every section renders visible.
document.documentElement.classList.add('anim-ready');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
