import { create } from 'zustand';
import {
  appliquerSoin,
  naitre,
  ouvrir,
  soinPossible,
  type ChoixDeNaissance,
  type EtatPartie,
  type MomentLocal,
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
  /** À chaque retour sur le jeu : reprend la Journée, ou ouvre la suivante si le jour de jeu a changé. */
  reprendre: () => Promise<void>;
}

/** La date et l'heure locales de l'appareil : le moteur, lui, ne lit jamais l'horloge. */
function maintenant(): MomentLocal {
  const date = new Date();
  return {
    annee: date.getFullYear(),
    mois: date.getMonth() + 1,
    jour: date.getDate(),
    heure: date.getHours(),
    minute: date.getMinutes(),
  };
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
      const sauvegardee = await chargerPartie();
      const partie = sauvegardee && ouvrir(sauvegardee, maintenant());
      // La Journée ouverte (ou close par un Coucher forcé) est enregistrée avant d'être montrée.
      if (partie && partie !== sauvegardee) await enregistrerPartie(partie);
      setState({ statut: 'pret', partie });
    },

    async reprendre() {
      await remplacer(() => {
        const { partie } = getState();
        if (!partie) return undefined;
        const ouverte = ouvrir(partie, maintenant());
        return ouverte === partie ? undefined : ouverte;
      });
    },

    async faireNaitre(choix) {
      const [graine = 0] = crypto.getRandomValues(new Uint32Array(1));
      await remplacer(() => ouvrir(naitre(choix, graine), maintenant()));
    },

    async soigner(soin, options = {}) {
      await remplacer(() => {
        const { partie } = getState();
        if (!partie) return undefined;
        // Onglet resté ouvert pendant la nuit : la nouvelle Journée s'ouvre, le Soin d'hier n'est pas appliqué.
        const ouverte = ouvrir(partie, maintenant());
        if (ouverte !== partie) return ouverte;
        return soinPossible(partie, soin, options) ? appliquerSoin(partie, soin, options).etat : undefined;
      });
    },
  };
});
