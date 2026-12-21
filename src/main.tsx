import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque/wdth.css';
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/newsreader/latin-400-italic.css';
import './design/tokens.css';
import './design/home.css';
import './design/cinema.css';
import './design/depth.css';
import './design/layout.css';
import './design/case.css';
import './design/sims.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Portfolio root element is missing.');

const parsedYear = Number(root.dataset.buildYear);
const buildYear = Number.isInteger(parsedYear) && parsedYear > 0 ? parsedYear : new Date().getFullYear();
const app = (
  <StrictMode>
    <App initialPath={window.location.pathname} buildYear={buildYear} />
  </StrictMode>
);

if (root.dataset.prerendered === 'true') {
  hydrateRoot(root, app, {
    onRecoverableError(error, info) {
      console.error('React hydration error:', error, info.componentStack);
    },
  });
} else {
  createRoot(root).render(app);
}
