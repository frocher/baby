import { useEffect, useSyncExternalStore } from 'react';
import type { Reglages } from '../../etat/preferences';
import { useJeu } from '../../etat/store';

export interface AttributsDAffichage {
  taille: Reglages['tailleTexte'];
  police: 'bd' | 'lisible';
  mouvement: 'normal' | 'reduit';
}

/**
 * Les réglages d'affichage, tels que posés sur `<html>` (`data-taille`, `data-police`,
 * `data-mouvement`). Le CSS ne lit que ces attributs : jamais `prefers-reduced-motion`
 * directement, pour que le réglage manuel l'emporte sur l'appareil.
 */
export function attributsDAffichage(reglages: Reglages, mouvementReduitParLAppareil: boolean): AttributsDAffichage {
  const reduit = reglages.animations === 'appareil' ? mouvementReduitParLAppareil : reglages.animations === 'reduites';
  return {
    taille: reglages.tailleTexte,
    police: reglages.policeLisible ? 'lisible' : 'bd',
    mouvement: reduit ? 'reduit' : 'normal',
  };
}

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
