import {
  appliquerSoin,
  ageDuBebe,
  bienEtre,
  epanouissementTotal,
  estUnImprevu,
  estUnPetitBonheur,
  naitre,
  ouvrir,
  stadeDuBebe,
  type EtatPartie,
  type MomentLocal,
  type OptionsDeSoin,
  type SoinId,
  type Stade,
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
  etatFinal: EtatPartie;
}

/** Garde-fou contre un profil qui ne finit jamais sa Journée. */
const GESTES_MAX_PAR_JOURNEE = 200;

/** L'enfance s'arrête à 36 mois ; la Rentrée (#34) s'y branchera. */
function enfanceFinie(etat: EtatPartie): boolean {
  return ageDuBebe(etat.bebe.ageSemaines).mois >= 36;
}

/** Une date fixe, un jour réel par Journée jouée. */
function jourReel(numero: number): MomentLocal {
  const date = new Date(Date.UTC(2026, 0, 1 + numero));
  return { annee: date.getUTCFullYear(), mois: date.getUTCMonth() + 1, jour: date.getUTCDate(), heure: 9, minute: 0 };
}

export function simulerEnfance(profil: ProfilDeParent, graine: number): Enfance {
  const parent = profil.adopter(new Tirage(graine ^ 0x5bd1e995));
  let etat = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), jourReel(0));
  const journees: BilanDeJournee[] = [];
  while (!enfanceFinie(etat)) {
    const [bilan, apres] = jouerJournee(parent, etat);
    journees.push(bilan);
    etat = ouvrir(apres, jourReel(journees.length));
  }
  return { journees, etatFinal: etat };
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
      stade: stadeDuBebe(depart.bebe.ageSemaines),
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
      colisDeMamie: ouverture.journee.journal.some((vignette) => vignette.evenement === 'colisDeMamie'),
      imprevus: etat.journee.journal.filter(estUnImprevu).length,
      reponsesImmediates,
      doudouPerdu: etat.journee.journal.filter((vignette) => vignette.evenement === 'doudouPerdu').length,
      reveilNocturne: ouverture.journee.journal.some((vignette) => vignette.evenement === 'reveilNocturne'),
      petitsBonheurs: etat.journee.journal.filter(estUnPetitBonheur).length,
    },
    etat,
  ];
}
