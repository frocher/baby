import { useSyncExternalStore } from 'react';
import { creerLecteurSon } from './lecteur';
import { creerSortieWebAudio } from './sortieWebAudio';

export { brancherSon } from './branchement';
export { CREDITS_SONORES } from './bruitages';
export type { SonId } from './declencheurs';

/** Lecteur unique de l'application ; la préférence « son coupé » vit dans localStorage. */
export const lecteurSon = creerLecteurSon({
  sortie: creerSortieWebAudio(),
  // Accès différé : localStorage peut lever une exception (navigation privée, iframe…).
  preferences: {
    getItem: (cle) => window.localStorage.getItem(cle),
    setItem: (cle, valeur) => window.localStorage.setItem(cle, valeur),
  },
});

export function useSonCoupe(): boolean {
  return useSyncExternalStore(lecteurSon.abonner, lecteurSon.estCoupe);
}
