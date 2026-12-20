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
