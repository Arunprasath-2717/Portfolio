import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/newsreader/latin-400';
import '@fontsource/newsreader/latin-400-italic';
import '@fontsource/newsreader/latin-600';
import '@fontsource/ibm-plex-sans/latin-400';
import '@fontsource/ibm-plex-sans/latin-500';
import '@fontsource/ibm-plex-sans/latin-600';
import '@fontsource/ibm-plex-sans/latin-700';
import './index.css';
import './optical.css';
import './crimson.css';
import './spatial.css';
import './iris.css';
import './cinematic.css';
import './fluid.css';
import './chapters.css';
import './project-film.css';
import './elite.css';
import './editorial.css';
import './studio-next.css';
import './work-gallery.css';
import './opening.css';
import './champagne.css';
import './wide-layout.css';
import '@fontsource/island-moments/latin-400';
import '@fontsource/quintessential/latin-400';
import '@fontsource/tiro-bangla/latin-400';
import '@fontsource/tiro-bangla/latin-400-italic';
import '@fontsource/charm/latin-400';
import '@fontsource/charm/latin-700';
import './signature-type.css';
import './amber-cherry.css';
import './mobile-fit.css';
import './portrait.css';
import './evidence.css';
import './simplified.css';
import './responsive-finish.css';
import './journey.css';
import './flow-polish.css';
import './motion-polish.css';
import './immersive-motion.css';
import './clear-glass.css';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/manrope';
import '@fontsource/big-shoulders-display/latin-700';
import '@fontsource/b612-mono/latin-400';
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
