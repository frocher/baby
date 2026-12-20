import { SEMAINES_PAR_JOURNEE, TAILLE_PAR_AGE } from './regles';

/** Les 4 tranches d'âge du Bébé, en mois. */
export type Stade = '0-6' | '6-12' | '12-18' | '18-36';

/** L'âge tel qu'on le dit : « 4 mois et 2 semaines ». */
export interface AgeAffiche {
  mois: number;
  semaines: number;
}

// Une année de 52 semaines et 12 mois : 3 mois font 13 semaines. Calculs entiers, sans arrondi flottant.
const MOIS_PAR_13_SEMAINES = 3;

export function ageDuBebe(ageSemaines: number): AgeAffiche {
  const mois = Math.floor((ageSemaines * MOIS_PAR_13_SEMAINES) / 13);
  const semaines = Math.floor((ageSemaines * MOIS_PAR_13_SEMAINES - mois * 13) / MOIS_PAR_13_SEMAINES);
  return { mois, semaines };
}

/** Le Stade se déduit de l'âge seul. */
export function stadeDuBebe(ageSemaines: number): Stade {
  const { mois } = ageDuBebe(ageSemaines);
  if (mois < 6) return '0-6';
  if (mois < 12) return '6-12';
  if (mois < 18) return '12-18';
  return '18-36';
}

/** Un point de la courbe de croissance de l'Album. */
export interface PointDeCroissance {
  ageSemaines: number;
  /** Taille en centimètres. */
  taille: number;
}

/** Taille du Bébé selon son âge, interpolée entre les repères de la table (au-delà du dernier, elle ne bouge plus). */
export function tailleDuBebe(ageSemaines: number): number {
  const suivant = TAILLE_PAR_AGE.findIndex((repere) => repere.ageSemaines >= ageSemaines);
  if (suivant === -1) return TAILLE_PAR_AGE.at(-1)?.taille ?? 0;
  const apres = TAILLE_PAR_AGE[suivant];
  const avant = TAILLE_PAR_AGE[suivant - 1];
  if (!apres) return 0;
  if (!avant || apres.ageSemaines === ageSemaines) return apres.taille;
  const part = (ageSemaines - avant.ageSemaines) / (apres.ageSemaines - avant.ageSemaines);
  return avant.taille + (apres.taille - avant.taille) * part;
}

/** La courbe de croissance : un point par Journée vécue, de la naissance à l'âge actuel. */
export function courbeDeCroissance(ageSemaines: number): PointDeCroissance[] {
  const points: PointDeCroissance[] = [];
  for (let age = 0; age <= ageSemaines; age += SEMAINES_PAR_JOURNEE) points.push({ ageSemaines: age, taille: tailleDuBebe(age) });
  return points;
}
