import type { Reglages } from '../../etat/preferences';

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
