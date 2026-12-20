import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { useJeu } from './etat/store';
import { brancherSon, lecteurSon } from './son';
import { App } from './ui/App';
import { ecouterInstallation } from './ui/installation';
import './ui/style.css';

brancherSon(useJeu, lecteurSon);
ecouterInstallation();

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
