import { create } from 'zustand';
import {
  appliquerSoin,
  naitre,
  soinPossible,
  type ChoixDeNaissance,
  type EtatPartie,
  type SoinId,
} from '../engine';
import { preparerFichierExport, type FichierExport } from './instantane';
import { lirePreferences, type Preferences, type SuiviSauvegarde } from './preferences';
import { chargerPartie, chargerPreferences, enregistrerPartie, enregistrerPreferences } from './sauvegarde';
import { apresExport, apresJourneeJouee, apresRentree, reporterRappel } from './suivi';

interface EtatDuJeu {
  /** Tant que la sauvegarde n'est pas relue, rien n'est affiché ni écrit. */
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
  /** Réglages et suivi des sauvegardes, hors de l'instantané de partie. */
  preferences: Preferences;
  demarrer: () => Promise<void>;
  faireNaitre: (choix: ChoixDeNaissance) => Promise<void>;
  soigner: (soin: SoinId) => Promise<void>;
  /** Remplace la partie par une partie importée (déjà validée) ; l'ancienne devient la copie de secours. */
  importer: (partie: EtatPartie) => Promise<void>;
  /** Prépare le fichier à télécharger et note la date de l'export. */
  exporter: () => Promise<FichierExport | undefined>;
  reporterRappelExport: () => Promise<void>;
  fermerInvitationInstallation: () => Promise<void>;
  /** À appeler à chaque Rentrée (#34) : déclenche le rappel d'export. */
  signalerRentree: () => Promise<void>;
  /** Modifie les réglages (son, guidage, accessibilité…) et les enregistre. */
  modifierReglages: (changements: Partial<Preferences['reglages']>) => Promise<void>;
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

  /** Même règle pour les préférences : enregistrer d'abord, afficher ensuite. */
  async function changerPreferences(calculer: (p: Preferences) => Preferences) {
    const preferences = calculer(getState().preferences);
    await enregistrerPreferences(preferences);
    setState({ preferences });
  }

  const changerSuivi = (calculer: (s: SuiviSauvegarde) => SuiviSauvegarde) =>
    changerPreferences((p) => ({ ...p, sauvegarde: calculer(p.sauvegarde) }));

  return {
    statut: 'chargement',
    partie: undefined,
    preferences: lirePreferences(undefined),

    async demarrer() {
      if (getState().statut === 'pret') return;
      const [partie, preferences] = await Promise.all([chargerPartie(), chargerPreferences()]);
      setState({ statut: 'pret', partie, preferences });
    },

    async faireNaitre(choix) {
      const [graine = 0] = crypto.getRandomValues(new Uint32Array(1));
      await remplacer(() => naitre(choix, graine));
    },

    async soigner(soin) {
      const avant = getState().partie;
      await remplacer(() => {
        const { partie } = getState();
        return partie && soinPossible(partie, soin) ? appliquerSoin(partie, soin).etat : undefined;
      });
      const apres = getState().partie;
      if (avant && apres !== avant && !avant.journee.terminee && apres?.journee.terminee) {
        const premierCoucher = !getState().preferences.sauvegarde.persistanceDemandee;
        if (premierCoucher) void navigator.storage?.persist?.().catch(() => false);
        await changerSuivi(apresJourneeJouee);
      }
    },

    async importer(partie) {
      await remplacer(() => partie);
    },

    async exporter() {
      const { partie } = getState();
      if (!partie) return undefined;
      const maintenant = new Date();
      const fichier = preparerFichierExport(partie, maintenant);
      await changerSuivi((s) => apresExport(s, maintenant));
      return fichier;
    },

    reporterRappelExport: () => changerSuivi(reporterRappel),
    fermerInvitationInstallation: () => changerSuivi((s) => ({ ...s, invitationInstallation: false })),
    signalerRentree: () => changerSuivi(apresRentree),
    modifierReglages: (changements) =>
      changerPreferences((p) => ({ ...p, reglages: { ...p.reglages, ...changements } as Preferences['reglages'] })),
  };
});
