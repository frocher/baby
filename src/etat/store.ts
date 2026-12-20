import { create } from 'zustand';
import {
  appliquerSoin,
  naitre,
  soinPossible,
  type ChoixDeNaissance,
  type EtatPartie,
  type OptionsDeSoin,
  type SoinId,
} from '../engine';
import { chargerPartie, enregistrerPartie } from './sauvegarde';

interface EtatDuJeu {
  /** Tant que la sauvegarde n'est pas relue, rien n'est affiché ni écrit. */
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
  demarrer: () => Promise<void>;
  faireNaitre: (choix: ChoixDeNaissance) => Promise<void>;
  soigner: (soin: SoinId, options?: OptionsDeSoin) => Promise<void>;
}

export const useJeu = create<EtatDuJeu>((setState, getState) => {
  /** Vrai pendant l'écriture d'un nouvel état : les Soins arrivés entre-temps sont ignorés. */
  let enregistrementEnCours = false;

  /**
   * Enregistre puis affiche : ce que le Parent voit est toujours déjà sauvegardé,
   * même s'il recharge la page aussitôt.
   */
  async function remplacer(calculer: () => EtatPartie | undefined) {
    if (enregistrementEnCours) return;
    const partie = calculer();
    if (!partie) return;
    enregistrementEnCours = true;
    try {
      await enregistrerPartie(partie);
      setState({ partie });
    } finally {
      enregistrementEnCours = false;
    }
  }

  return {
    statut: 'chargement',
    partie: undefined,

    async demarrer() {
      if (getState().statut === 'pret') return;
      const partie = await chargerPartie();
      setState({ statut: 'pret', partie });
    },

    async faireNaitre(choix) {
      const [graine = 0] = crypto.getRandomValues(new Uint32Array(1));
      await remplacer(() => naitre(choix, graine));
    },

    async soigner(soin, options = {}) {
      await remplacer(() => {
        const { partie } = getState();
        return partie && soinPossible(partie, soin, options) ? appliquerSoin(partie, soin, options).etat : undefined;
      });
    },
  };
});
