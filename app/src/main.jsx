import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/playfair-display/wght.css';
import '@fontsource-variable/playfair-display/wght-italic.css';
import '@fontsource-variable/inter/wght.css';
import './styles.css';
import './pages.css';
import gsap from 'gsap';
import App from './App.jsx';

// Keep motion on schedule even when a slow GPU drops frames.
gsap.ticker.lagSmoothing(0);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
