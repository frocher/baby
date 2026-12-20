import type { EtatPartie } from '../engine';
import { sonsAJouer } from './declencheurs';
import type { LecteurSon } from './lecteur';

interface EtatObserve {
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
}

interface Observable {
  subscribe(ecouteur: (etat: EtatObserve, precedent: EtatObserve) => void): () => void;
}

/**
 * Fait sonner les changements de partie. La relecture de la sauvegarde au démarrage
 * reste silencieuse : recharger après le Coucher ne relance pas la berceuse.
 */
export function brancherSon(jeu: Observable, lecteur: Pick<LecteurSon, 'jouer'>): () => void {
  return jeu.subscribe((etat, precedent) => {
    if (precedent.statut === 'chargement') return;
    for (const son of sonsAJouer(precedent.partie, etat.partie)) lecteur.jouer(son);
  });
}
