import { create } from 'zustand';
import {
  appliquerSoin,
  naitre,
  reglerGuidage,
  ouvrir,
  soinPossible,
  visiter,
  type ChoixDeNaissance,
  type EtatPartie,
  type LieuDeMamie,
  type MomentLocal,
  type OptionsDeSoin,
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
  soigner: (soin: SoinId, options?: OptionsDeSoin) => Promise<void>;
  /** Réglage « guidage de Mamie ». */
  reglerGuidage: (actif: boolean) => Promise<void>;
  /** Première visite d'un lieu : renvoie la réplique de Mamie, une seule fois. */
  visiter: (lieu: LieuDeMamie) => Promise<string | undefined>;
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
      await remplacer(() => ouvrir(naitre(choix, graineAleatoire(), dateLocale(new Date())), maintenant()));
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
