import { create } from 'zustand';
import {
  appliquerSoin,
  naitre,
  reglerGuidage,
  soinPossible,
  visiter,
  type ChoixDeNaissance,
  type EtatPartie,
  type LieuDeMamie,
  type SoinId,
} from '../engine';
import { dateLocale, graineAleatoire } from './hasard';
import { chargerPartie, enregistrerPartie } from './sauvegarde';

interface EtatDuJeu {
  /** Tant que la sauvegarde n'est pas relue, rien n'est affiché ni écrit. */
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
  demarrer: () => Promise<void>;
  faireNaitre: (choix: ChoixDeNaissance) => Promise<void>;
  soigner: (soin: SoinId) => Promise<void>;
  /** Réglage « guidage de Mamie ». */
  reglerGuidage: (actif: boolean) => Promise<void>;
  /** Première visite d'un lieu : renvoie la réplique de Mamie, une seule fois. */
  visiter: (lieu: LieuDeMamie) => Promise<string | undefined>;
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
      await remplacer(() => naitre(choix, graineAleatoire(), dateLocale(new Date())));
    },

    async soigner(soin) {
      await remplacer(() => {
        const { partie } = getState();
        return partie && soinPossible(partie, soin) ? appliquerSoin(partie, soin).etat : undefined;
      });
    },

    async reglerGuidage(actif) {
      await remplacer(() => {
        const { partie } = getState();
        return partie && reglerGuidage(partie, actif);
      });
    },

    async visiter(lieu) {
      let replique: string | undefined;
      await remplacer(() => {
        const { partie } = getState();
        if (!partie || partie.mamie.lieuxVisites.includes(lieu)) return undefined;
        const visite = visiter(partie, lieu);
        replique = visite.replique;
        return visite.etat;
      });
      return replique;
    },
  };
});
