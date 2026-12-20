import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useJeu } from './etat/store';
import { brancherSon, lecteurSon } from './son';
import { App } from './ui/App';
import './ui/style.css';

brancherSon(useJeu, lecteurSon);

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
