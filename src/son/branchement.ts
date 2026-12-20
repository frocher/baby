import type { EtatPartie } from '../engine';
import { sonsAJouer } from './declencheurs';
import type { LecteurSon } from './lecteur';

interface EtatObserve {
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
  preferences: { reglages: { sonCoupe: boolean } };
}

interface Observable {
  getState(): EtatObserve;
  subscribe(ecouteur: (etat: EtatObserve, precedent: EtatObserve) => void): () => void;
}

/**
 * Fait sonner les changements de partie, et coupe ou rétablit le son selon le réglage du Parent.
 * La relecture de la sauvegarde au démarrage reste silencieuse : recharger après le Coucher ne
 * relance pas la berceuse.
 */
export function brancherSon(jeu: Observable, lecteur: Pick<LecteurSon, 'jouer' | 'couper'>): () => void {
  lecteur.couper(jeu.getState().preferences.reglages.sonCoupe);
  return jeu.subscribe((etat, precedent) => {
    const { sonCoupe } = etat.preferences.reglages;
    if (sonCoupe !== precedent.preferences.reglages.sonCoupe) lecteur.couper(sonCoupe);
    if (precedent.statut === 'chargement') return;
    for (const son of sonsAJouer(precedent.partie, etat.partie)) lecteur.jouer(son);
  });
}
