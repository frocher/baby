import { useSyncExternalStore } from 'react';

/** Largeur à partir de laquelle la Journée s'affiche en trois colonnes (rail, Planche, panneau de Soins). */
const ORDINATEUR = '(min-width: 900px)';

/** Vrai sur un écran d'ordinateur, suivi en direct quand la fenêtre change de taille. */
export function useEcranOrdinateur(): boolean {
  return useSyncExternalStore(
    (prevenir) => {
      const requete = window.matchMedia(ORDINATEUR);
      requete.addEventListener('change', prevenir);
      return () => requete.removeEventListener('change', prevenir);
    },
    () => window.matchMedia(ORDINATEUR).matches,
  );
}
