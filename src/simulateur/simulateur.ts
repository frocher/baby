import {
  appliquerSoin,
  bulletinDeRentree,
  deviner,
  DOMAINES,
  naitreDansLaFamille,
  PETITS_BONHEURS,
  type Bulletin,
  type Case,
  type Domaine,
  type Personnalite,
  bienEtre,
  epanouissementTotal,
  estUnImprevuDeLaJournee,
  estUnPetitBonheur,
  naitre,
  ouvrir,
  type EtatPartie,
  type MomentLocal,
  type OptionsDeSoin,
  type SoinId,
  type Stade,
  stadeDe,
} from '../engine';
import { affairesDeLaPartie, type Affaires } from './affaires';
import { Tirage } from './tirage';

/** Un geste du Parent : un Soin et ses options. */
export interface Geste {
  soin: SoinId;
  options?: OptionsDeSoin;
}

/** Laisser la Journée en plan : elle se terminera par un Coucher forcé le lendemain. */
export const ABANDONNER = 'abandonner';
export type Decision = Geste | typeof ABANDONNER;

/** Un Parent pendant une enfance : il peut garder une mémoire (Jauge oubliée, plan du jour…). */
export interface Parent {
  /** Les achats du matin à la Boutique (sans consommer de temps), avant le premier Soin. */
  faireLesCourses(etat: EtatPartie): EtatPartie;
  /** Le prochain geste de la Journée en cours. */
  decider(etat: EtatPartie, affaires: Affaires): Decision;
}

/** Un profil de Parent (spec, section 16) : une façon de jouer, déclinée à chaque enfance. */
export interface ProfilDeParent {
  nom: string;
  /** Le Parent d'une enfance ; `tirage` est son propre hasard (graine fixe). */
  adopter(tirage: Tirage): Parent;
}

/** Ce que le simulateur retient d'une Journée. */
export interface BilanDeJournee {
  stade: Stade;
  /** Soins donnés par le Parent, Coucher compris (pas le Coucher forcé). */
  soins: number;
  /** Minutes de la Journée utilisées : de 8 h à la fin du dernier Soin, au plus 720. */
  minutes: number;
  siestes: number;
  /** Bien-être après chaque Soin, pondéré par sa durée. */
  bienEtreMoyen: number;
  /** Une Jauge est tombée à 0 % pendant la Journée. */
  jaugeAZero: boolean;
  /** Épanouissement total gagné pendant la Journée. */
  epanouissement: number;
  soinsDistincts: number;
  /** Jouets et livres différents utilisés. */
  objetsDistincts: number;
  /** Jouets et livres que le Parent avait sous la main (le Trousseau n'en a pas : il faut les acheter). */
  objetsDisponibles: number;
  abandonnee: boolean;
  /** Mamie a dû déposer un colis : un consommable essentiel manquait, faute de Sous. */
  colisDeMamie: boolean;
  /** Imprévus arrivés pendant la Journée (réveil nocturne à part). */
  imprevus: number;
  /** Imprévus résolus par le Soin qui les a suivis. */
  reponsesImmediates: number;
  /** « Doudou perdu » parmi les Imprévus de la Journée. */
  doudouPerdu: number;
  /** La Journée s'est ouverte sur une nuit agitée. */
  reveilNocturne: boolean;
  /** Petits bonheurs offerts pendant la Journée. */
  petitsBonheurs: number;
}

export interface Enfance {
  journees: BilanDeJournee[];
  /** L'état après la Rentrée : Bulletin reçu, paquets pas encore ouverts. */
  etatFinal: EtatPartie;
  bulletin: Bulletin;
}

/** Les indices de Personnalité que le Parent a lus dans le Journal, par Domaine. */
type Indices = Record<Domaine, { enthousiastes: number; boudeuses: number }>;

function lireLesIndices(indices: Indices, journal: readonly Case[]): void {
  for (const vignette of journal) {
    const domaineDuBonheur = vignette.evenement && PETITS_BONHEURS[vignette.evenement as keyof typeof PETITS_BONHEURS]?.domaine;
    if (domaineDuBonheur) indices[domaineDuBonheur].enthousiastes += 1;
    // Bulle d'indice : `case.<soin>.<palier>.<enthousiaste|boudeuse>.<domaine>` (#41).
    const morceaux = vignette.bulle.split('.');
    const rang = morceaux.findIndex((m) => m === 'enthousiaste' || m === 'boudeuse');
    const ton = morceaux[rang];
    const domaine = morceaux[rang + 1];
    if (rang >= 0 && DOMAINES.includes(domaine as Domaine)) {
      indices[domaine as Domaine][ton === 'enthousiaste' ? 'enthousiastes' : 'boudeuses'] += 1;
    }
  }
}

/** Tout Parent devine de la même façon : le Domaine aux indices les plus enthousiastes, et celui qui fait le plus bouder. */
function devinerDepuis(indices: Indices): Personnalite {
  const classe = (mesure: (d: Domaine) => number) => [...DOMAINES].sort((a, b) => mesure(b) - mesure(a));
  const favorise = classe((d) => indices[d].enthousiastes)[0]!;
  const freine = classe((d) => indices[d].boudeuses).find((d) => d !== favorise)!;
  return { favorise, freine };
}

/** Garde-fou contre un profil qui ne finit jamais sa Journée. */
const GESTES_MAX_PAR_JOURNEE = 200;

/** L'enfance s'arrête à la Rentrée, au soir de la dernière Journée. */
function enfanceFinie(etat: EtatPartie): boolean {
  return etat.rentree !== null;
}

/** Une date fixe, un jour réel par Journée jouée. */
function jourReel(numero: number): MomentLocal {
  const date = new Date(Date.UTC(2026, 0, 1 + numero));
  return { annee: date.getUTCFullYear(), mois: date.getUTCMonth() + 1, jour: date.getUTCDate(), heure: 9, minute: 0 };
}

/**
 * Une enfance, de la Naissance à la Rentrée. `naissance` fait naître le Bébé : le premier de la
 * Famille par défaut (avec le Trousseau), ou un Bébé suivant (voir `simulerFamille`), qui commence
 * le jour réel `premierJour`.
 */
export function simulerEnfance(
  profil: ProfilDeParent,
  graine: number,
  naissance: () => EtatPartie = () => naitre({ prenom: 'Lou', sexe: 'fille' }, graine),
  premierJour = 0,
): Enfance {
  const parent = profil.adopter(new Tirage(graine ^ 0x5bd1e995));
  let etat = ouvrir(naissance(), jourReel(premierJour));
  const journees: BilanDeJournee[] = [];
  const indices = Object.fromEntries(DOMAINES.map((d) => [d, { enthousiastes: 0, boudeuses: 0 }])) as Indices;
  while (!enfanceFinie(etat)) {
    const [bilan, apres] = jouerJournee(parent, etat);
    journees.push(bilan);
    lireLesIndices(indices, apres.journee.journal);
    etat = ouvrir(apres, jourReel(premierJour + journees.length));
  }
  const etatFinal = deviner(etat, devinerDepuis(indices));
  return { journees, etatFinal, bulletin: bulletinDeRentree(etatFinal)! };
}

/** Plusieurs Bébés de suite dans la même Famille : chacun hérite des affaires et des Sous du précédent. */
export function simulerFamille(profil: ProfilDeParent, graine: number, bebes: number): Enfance[] {
  const enfances: Enfance[] = [];
  // Chaque Bébé suivant commence le lendemain réel de la Rentrée de son aîné.
  let premierJour = 0;
  for (let rang = 0; rang < bebes; rang++) {
    const aine = enfances.at(-1)?.etatFinal;
    const graineDuBebe = rang === 0 ? graine : graine * 7919 + rang;
    const enfance = simulerEnfance(
      profil,
      graineDuBebe,
      () => (aine ? naitreDansLaFamille(aine, { prenom: `Bébé ${rang + 1}`, sexe: 'fille' }, graineDuBebe) : naitre({ prenom: 'Lou', sexe: 'fille' }, graine)),
      premierJour,
    );
    enfances.push(enfance);
    premierJour += enfance.journees.length;
  }
  return enfances;
}

function jouerJournee(parent: Parent, ouverture: EtatPartie): [BilanDeJournee, EtatPartie] {
  const depart = parent.faireLesCourses(ouverture);
  const affaires = affairesDeLaPartie(depart);
  let etat = depart;
  let soins = 0;
  let siestes = 0;
  let bienEtrePondere = 0;
  let jaugeAZero = Object.values(etat.jauges).some((valeur) => valeur <= 0);
  let abandonnee = false;
  let reponsesImmediates = 0;
  const soinsDonnes = new Set<SoinId>();
  const objets = new Set<string>();
  while (!etat.journee.terminee) {
    if (soins >= GESTES_MAX_PAR_JOURNEE) throw new Error('Le Parent simulé ne termine pas sa Journée');
    const decision = parent.decider(etat, affaires);
    if (decision === ABANDONNER) {
      abandonnee = true;
      break;
    }
    const avant = etat.journee.minute;
    const immediat = etat.journee.imprevu?.immediat === true;
    etat = appliquerSoin(etat, decision.soin, decision.options).etat;
    if (immediat && !etat.journee.imprevu && decision.soin !== 'coucher') reponsesImmediates += 1;
    soins += 1;
    if (decision.soin === 'sieste') siestes += 1;
    soinsDonnes.add(decision.soin);
    if (decision.options?.objet) objets.add(decision.options.objet);
    bienEtrePondere += bienEtre(etat.jauges) * (etat.journee.minute - avant);
    jaugeAZero ||= Object.values(etat.jauges).some((valeur) => valeur <= 0);
  }
  const minutes = Math.min(etat.journee.minute, 20 * 60) - depart.journee.minute;
  const duree = etat.journee.minute - depart.journee.minute;
  return [
    {
      stade: stadeDe(depart),
      soins,
      minutes,
      siestes,
      bienEtreMoyen: duree > 0 ? bienEtrePondere / duree : bienEtre(etat.jauges),
      jaugeAZero,
      epanouissement: epanouissementTotal(etat.epanouissement) - epanouissementTotal(depart.epanouissement),
      soinsDistincts: soinsDonnes.size,
      objetsDistincts: objets.size,
      objetsDisponibles: affaires.jouets.length + affaires.livres.length,
      abandonnee,
      colisDeMamie: ouverture.journee.journal.some((vignette) => vignette.speciale === 'colisDeMamie'),
      imprevus: etat.journee.journal.filter(estUnImprevuDeLaJournee).length,
      reponsesImmediates,
      doudouPerdu: etat.journee.journal.filter((vignette) => vignette.evenement === 'doudouPerdu').length,
      reveilNocturne: ouverture.journee.journal.some((vignette) => vignette.evenement === 'reveilNocturne'),
      petitsBonheurs: etat.journee.journal.filter(estUnPetitBonheur).length,
    },
    etat,
  ];
}
