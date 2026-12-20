import { SEMAINES_PAR_JOURNEE, TAILLE_PAR_AGE } from './regles';

/** Les 4 tranches d'âge du Bébé, en mois, dans l'ordre. */
export const STADES = ['0-6', '6-12', '12-18', '18-36'] as const;
export type Stade = (typeof STADES)[number];

/** Le mois où chaque Stade se termine. */
export const MOIS_DE_FIN_DU_STADE: Readonly<Record<Stade, number>> = { '0-6': 6, '6-12': 12, '12-18': 18, '18-36': 36 };

/** Le rang du Stade (0 pour 0-6) : un Stade passé a un rang plus petit. */
export function rangDuStade(stade: Stade): number {
  return STADES.indexOf(stade);
}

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

/** Le Stade actuel du Bébé de la partie. */
export function stadeDe(etat: { bebe: { ageSemaines: number } }): Stade {
  return stadeDuBebe(etat.bebe.ageSemaines);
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
