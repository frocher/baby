import { DOMAINES, epanouissementTotal, MENTIONS, type Bulletin, type Domaine, type EtatPartie, type Mention, type Stade } from '../engine';
import { simulerEnfance, type BilanDeJournee, type ProfilDeParent } from './simulateur';

/** Les enfances d'un profil, résumées : les cibles s'y mesurent, le rapport les affiche. */
export interface Synthese {
  profil: string;
  enfances: number;
  /** Toutes les Journées de toutes les enfances, pour les cibles qui en ont besoin. */
  journees: BilanDeJournee[];
  /** Les Journées de chaque enfance, dans l'ordre. */
  journeesParEnfance: BilanDeJournee[][];
  /** L'état de chaque enfance à la Rentrée, Bulletin reçu. */
  finales: EtatPartie[];
  /** Le Bulletin de Rentrée de chaque enfance. */
  bulletins: Bulletin[];
  /** Part des enfances (0 à 1) qui reçoivent chaque Mention. */
  mentions: Record<Mention, number>;
  moyennes: {
    /** Par Journée non abandonnée. */
    soins: number;
    minutes: number;
    siestes: number;
    soinsDistincts: number;
    objetsDistincts: number;
    /** Par Journée. */
    bienEtre: number;
    epanouissementParJournee: number;
    /** À 36 mois. */
    epanouissementFinal: number;
    /** Imprévus par Journée (toutes les Journées). */
    imprevus: number;
    /** « Doudou perdu » par enfance. */
    doudouPerduParEnfance: number;
    /** Petits bonheurs par Journée (toutes les Journées). */
    petitsBonheurs: number;
  };
  /** Part des Journées (0 à 1), et des enfances où le Doudou préféré a été découvert. */
  parts: {
    jaugeAZero: number;
    abandonnees: number;
    colisDeMamie: number;
    reveilNocturne: number;
    doudouDecouvert: number;
    /** Enfances qui finissent avec le Domaine favorisé en tête et le Domaine freiné en dernier. */
    personnaliteLisible: number;
    /** Enfances dont la Personnalité est devinée à la Rentrée. */
    devinee: number;
  };
  /** Siestes moyennes par Journée non abandonnée, à chaque Stade. */
  siestesParStade: Partial<Record<Stade, number>>;
}

/** Le Domaine favorisé termine strictement en tête, le Domaine freiné strictement en dernier. */
function personnaliteLisible({ epanouissement, personnalite }: EtatPartie): boolean {
  const autres = (domaine: Domaine) => DOMAINES.filter((d) => d !== domaine).map((d) => epanouissement[d]);
  return (
    epanouissement[personnalite.favorise] > Math.max(...autres(personnalite.favorise)) &&
    epanouissement[personnalite.freine] < Math.min(...autres(personnalite.freine))
  );
}

export function moyenne(valeurs: readonly number[]): number {
  return valeurs.length === 0 ? 0 : valeurs.reduce((somme, valeur) => somme + valeur, 0) / valeurs.length;
}

/** La part (0 à 1) des éléments qui vérifient le prédicat. */
export function part<T>(elements: readonly T[], predicat: (element: T) => boolean): number {
  return elements.length === 0 ? 0 : elements.filter(predicat).length / elements.length;
}

export function simulerProfil(profil: ProfilDeParent, graines: readonly number[]): Synthese {
  const enfances = graines.map((graine) => simulerEnfance(profil, graine));
  const journees = enfances.flatMap((enfance) => enfance.journees);
  const completes = journees.filter((journee) => !journee.abandonnee);
  const moyenneDes = (mesure: (journee: BilanDeJournee) => number, parmi = completes) => moyenne(parmi.map(mesure));
  const stades = [...new Set(journees.map((journee) => journee.stade))];
  return {
    profil: profil.nom,
    enfances: enfances.length,
    journees,
    journeesParEnfance: enfances.map((enfance) => enfance.journees),
    finales: enfances.map((enfance) => enfance.etatFinal),
    bulletins: enfances.map((enfance) => enfance.bulletin),
    mentions: Object.fromEntries(MENTIONS.map((m) => [m, part(enfances, (e) => e.bulletin.mention === m)])) as Record<Mention, number>,
    moyennes: {
      soins: moyenneDes((j) => j.soins),
      minutes: moyenneDes((j) => j.minutes),
      siestes: moyenneDes((j) => j.siestes),
      soinsDistincts: moyenneDes((j) => j.soinsDistincts),
      objetsDistincts: moyenneDes((j) => j.objetsDistincts),
      bienEtre: moyenneDes((j) => j.bienEtreMoyen, journees),
      epanouissementParJournee: moyenneDes((j) => j.epanouissement, journees),
      epanouissementFinal: moyenne(enfances.map((enfance) => epanouissementTotal(enfance.etatFinal.epanouissement))),
      imprevus: moyenneDes((j) => j.imprevus, journees),
      petitsBonheurs: moyenneDes((j) => j.petitsBonheurs, journees),
      doudouPerduParEnfance: moyenne(enfances.map((enfance) => enfance.journees.reduce((total, j) => total + j.doudouPerdu, 0))),
    },
    parts: {
      jaugeAZero: part(journees, (j) => j.jaugeAZero),
      abandonnees: part(journees, (j) => j.abandonnee),
      colisDeMamie: part(journees, (j) => j.colisDeMamie),
      reveilNocturne: part(journees, (j) => j.reveilNocturne),
      doudouDecouvert: part(enfances, (enfance) => enfance.etatFinal.doudouPrefereDecouvert !== null),
      personnaliteLisible: part(enfances, (enfance) => personnaliteLisible(enfance.etatFinal)),
      devinee: part(enfances, (enfance) => enfance.bulletin.devinee),
    },
    siestesParStade: Object.fromEntries(
      stades.map((stade) => [stade, moyenneDes((j) => j.siestes, completes.filter((j) => j.stade === stade))]),
    ),
  };
}
