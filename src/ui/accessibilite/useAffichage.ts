import { useEffect, useSyncExternalStore } from 'react';
import { useJeu } from '../../etat/store';
import { attributsDAffichage } from './affichage';

const MOUVEMENT_REDUIT = '(prefers-reduced-motion: reduce)';

function useMouvementReduitParLAppareil(): boolean {
  return useSyncExternalStore(
    (prevenir) => {
      const requete = window.matchMedia(MOUVEMENT_REDUIT);
      requete.addEventListener('change', prevenir);
      return () => requete.removeEventListener('change', prevenir);
    },
    () => window.matchMedia(MOUVEMENT_REDUIT).matches,
  );
}

/** Applique les réglages d'affichage à tout le document, en direct. À monter une fois dans `App`. */
export function useAffichage() {
  const reglages = useJeu((s) => s.preferences.reglages);
  const reduit = useMouvementReduitParLAppareil();
  const { taille, police, mouvement } = attributsDAffichage(reglages, reduit);
  useEffect(() => {
    const racine = document.documentElement.dataset;
    racine.taille = taille;
    racine.police = police;
    racine.mouvement = mouvement;
  }, [taille, police, mouvement]);
}
