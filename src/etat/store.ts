import { create } from 'zustand';
import {
  achatPossible,
  acheter,
  appliquerSoin,
  changerDeColoris,
  colorisPossible,
  rangementPossible,
  ranger,
  sortiePossible,
  sortir,
  deviner,
  naitre,
  naitreDansLaFamille,
  ouvrirUnPaquet,
  type Personnalite,
  ouvrir,
  refaireLePlein,
  soinPossible,
  type Article,
  type ColorisDeTenue,
  type OptionsDAchat,
  type TenueId,
  visiter,
  type ChoixDeNaissance,
  type EtatPartie,
  type LieuDeMamie,
  type OptionsDeSoin,
  type SoinId,
  type ObjetId,
} from '../engine';
import { graineAleatoire } from './hasard';
import { dateLocale, maintenant } from './horloge';
import { preparerFichierExport, type FichierExport } from './instantane';
import { lirePreferences, type Preferences, type SuiviSauvegarde } from './preferences';
import {
  chargerPartie,
  chargerPartieDAvantLImport,
  chargerPreferences,
  enregistrerImport,
  enregistrerPartie,
  enregistrerPreferences,
  restaurerPartieDAvantLImport,
} from './sauvegarde';
import { apresExport, apresJourneeJouee, apresRentree, journeeTerminee, reporterRappel } from './suivi';

interface EtatDuJeu {
  /** Tant que la sauvegarde n'est pas relue, rien n'est affiché ni écrit. */
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
  /** Réglages et suivi des sauvegardes, hors de l'instantané de partie. */
  preferences: Preferences;
  demarrer: () => Promise<void>;
  /** La Naissance : le premier Bébé, ou le suivant de la Famille une fois le Bulletin de Rentrée reçu. */
  faireNaitre: (choix: ChoixDeNaissance) => Promise<void>;
  /** « Devine sa Personnalité » : révèle la Personnalité et remet le Bulletin de Rentrée. */
  deviner: (devinette: Personnalite) => Promise<void>;
  /** Ouvre le paquet cadeau suivant du Bulletin. */
  ouvrirUnPaquet: () => Promise<void>;
  soigner: (soin: SoinId, options?: OptionsDeSoin) => Promise<void>;
  /** Achat à la Boutique : livré tout de suite, sans consommer de temps. */
  acheter: (article: Article, options?: OptionsDAchat) => Promise<void>;
  /** Change le Coloris d'une tenue possédée, gratuitement. */
  changerDeColoris: (tenue: TenueId, coloris: ColorisDeTenue) => Promise<void>;
  /** Range un objet possédé, ou le ressort. */
  ranger: (objet: ObjetId) => Promise<void>;
  sortir: (objet: ObjetId) => Promise<void>;
  /** « Refaire le plein » : environ 5 Journées de chaque consommable utile au Stade. */
  refaireLePlein: () => Promise<void>;
  /** Première visite d'un lieu : renvoie la réplique de Mamie, une seule fois. */
  visiter: (lieu: LieuDeMamie) => Promise<string | undefined>;
  /** À chaque retour sur le jeu : reprend la Journée, ou ouvre la suivante si le jour de jeu a changé. */
  reprendre: () => Promise<void>;
  /** Remplace la partie par une partie importée (déjà validée) ; l'ancienne est gardée à part. */
  importer: (partie: EtatPartie) => Promise<void>;
  /** La partie qu'a remplacée le dernier import, que le Parent peut retrouver (US 94). */
  partieDAvantLImport: EtatPartie | undefined;
  /** Revient à la partie d'avant l'import ; la partie importée prend sa place. */
  restaurerPartieDAvantLImport: () => Promise<void>;
  /** Prépare le fichier à télécharger et note la date de l'export. */
  exporter: () => Promise<FichierExport | undefined>;
  reporterRappelExport: () => Promise<void>;
  fermerInvitationInstallation: () => Promise<void>;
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
  async function remplacer(calculer: () => EtatPartie | undefined, enregistrer = enregistrerPartie) {
    if (enregistrementEnCours) return;
    const partie = calculer();
    if (!partie) return;
    enregistrementEnCours = true;
    try {
      await enregistrer(partie);
      setState({ partie });
    } finally {
      enregistrementEnCours = false;
    }
  }

  /** Remplace la partie en cours par ce qu'en fait `changer` ; rien si elle n'existe pas ou ne change pas. */
  const changerLaPartie = (changer: (partie: EtatPartie) => EtatPartie | undefined) =>
    remplacer(() => {
      const { partie } = getState();
      if (!partie) return undefined;
      const apres = changer(partie);
      return apres === partie ? undefined : apres;
    });

  /** Après une Rentrée : le rappel d'export « mets son Album à l'abri » s'affiche. */
  const signalerRentree = () => changerSuivi(apresRentree);

  /** Même règle pour les préférences : enregistrer d'abord, afficher ensuite. */
  async function changerPreferences(calculer: (p: Preferences) => Preferences) {
    const preferences = calculer(getState().preferences);
    await enregistrerPreferences(preferences);
    setState({ preferences });
  }

  const changerSuivi = (calculer: (s: SuiviSauvegarde) => SuiviSauvegarde) =>
    changerPreferences((p) => ({ ...p, sauvegarde: calculer(p.sauvegarde) }));

  /** Compte les Journées jouées ; après le premier Coucher, demande le stockage persistant. */
  async function noterJourneeJouee(avant: EtatPartie | undefined, apres: EtatPartie | undefined) {
    if (!journeeTerminee(avant, apres)) return;
    if (!getState().preferences.sauvegarde.persistanceDemandee) {
      void navigator.storage?.persist?.().catch(() => false);
    }
    await changerSuivi(apresJourneeJouee);
  }

  return {
    statut: 'chargement',
    partie: undefined,
    preferences: lirePreferences(undefined),
    partieDAvantLImport: undefined,

    async demarrer() {
      if (getState().statut === 'pret') return;
      const [sauvegardee, preferences, partieDAvantLImport] = await Promise.all([
        chargerPartie(),
        chargerPreferences(),
        chargerPartieDAvantLImport(),
      ]);
      setState({ preferences, partieDAvantLImport });
      const partie = sauvegardee && ouvrir(sauvegardee, maintenant());
      // La Journée ouverte (ou close par un Coucher forcé) est enregistrée avant d'être montrée.
      if (partie && partie !== sauvegardee) await enregistrerPartie(partie);
      setState({ statut: 'pret', partie });
      await noterJourneeJouee(sauvegardee, partie);
    },

    async reprendre() {
      const avant = getState().partie;
      await changerLaPartie((partie) => ouvrir(partie, maintenant()));
      await noterJourneeJouee(avant, getState().partie);
    },

    async faireNaitre(choix) {
      await remplacer(() => {
        const { partie } = getState();
        const graine = graineAleatoire();
        const date = dateLocale(new Date());
        // Après le Bulletin, le Bébé suivant naît dans la Famille et hérite de ses affaires.
        const ne = partie?.rentree?.etape === 'bulletin' ? naitreDansLaFamille(partie, choix, graine, date) : naitre(choix, graine, date);
        return ouvrir(ne, maintenant());
      });
    },

    async deviner(devinette) {
      const avant = getState().partie;
      await changerLaPartie((partie) => (partie.rentree?.etape === 'devinette' ? deviner(partie, devinette) : undefined));
      // Le Bébé a rejoint la Famille : le rappel d'export de Rentrée s'affiche.
      if (getState().partie !== avant) await signalerRentree();
    },

    ouvrirUnPaquet: () => changerLaPartie(ouvrirUnPaquet),

    // La Boutique est ouverte même la nuit : l'achat suit l'ouverture de la Journée suivante, s'il y a lieu.
    acheter: (article, options) =>
      changerLaPartie((partie) => {
        const ouverte = ouvrir(partie, maintenant());
        return achatPossible(ouverte, article) ? acheter(ouverte, article, options) : ouverte;
      }),

    changerDeColoris: (tenue, coloris) =>
      changerLaPartie((partie) => (colorisPossible(partie, tenue, coloris) ? changerDeColoris(partie, tenue, coloris) : undefined)),

    ranger: (objet) => changerLaPartie((partie) => (rangementPossible(partie, objet) ? ranger(partie, objet) : undefined)),

    sortir: (objet) => changerLaPartie((partie) => (sortiePossible(partie, objet) ? sortir(partie, objet) : undefined)),

    refaireLePlein: () => changerLaPartie((partie) => refaireLePlein(ouvrir(partie, maintenant()))),

    async soigner(soin, options = {}) {
      const avant = getState().partie;
      await changerLaPartie((partie) => {
        // Onglet resté ouvert pendant la nuit : la nouvelle Journée s'ouvre, le Soin d'hier n'est pas appliqué.
        const ouverte = ouvrir(partie, maintenant());
        if (ouverte !== partie) return ouverte;
        return soinPossible(partie, soin, options) ? appliquerSoin(partie, soin, options).etat : undefined;
      });
      await noterJourneeJouee(avant, getState().partie);
    },

    async visiter(lieu) {
      let replique: string | undefined;
      await changerLaPartie((partie) => {
        // Le moteur décide si Mamie parle : une seule fois par lieu.
        const visite = visiter(partie, lieu);
        replique = visite.replique;
        return visite.etat;
      });
      return replique;
    },

    async importer(partie) {
      const remplacee = getState().partie;
      // Une sauvegarde d'hier reprend comme au chargement : la Journée suivante s'ouvre.
      await remplacer(() => ouvrir(partie, maintenant()), enregistrerImport);
      if (remplacee) setState({ partieDAvantLImport: remplacee });
    },

    async restaurerPartieDAvantLImport() {
      if (enregistrementEnCours) return;
      enregistrementEnCours = true;
      try {
        const importee = getState().partie;
        const restauree = await restaurerPartieDAvantLImport();
        if (restauree) setState({ partie: ouvrir(restauree, maintenant()), partieDAvantLImport: importee });
      } finally {
        enregistrementEnCours = false;
      }
    },

    async exporter() {
      const { partie } = getState();
      if (!partie) return undefined;
      const le = new Date();
      const fichier = preparerFichierExport(partie, le);
      await changerSuivi((s) => apresExport(s, le));
      return fichier;
    },

    reporterRappelExport: () => changerSuivi(reporterRappel),
    fermerInvitationInstallation: () => changerSuivi((s) => ({ ...s, invitationInstallation: false })),
    modifierReglages: (changements) =>
      changerPreferences((p) => ({ ...p, reglages: { ...p.reglages, ...changements } as Preferences['reglages'] })),
  };
});
