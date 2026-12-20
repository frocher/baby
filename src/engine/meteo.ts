import type { EtatPartie } from './etat';
import { tirerEntier, type Hasard } from './hasard';
import { METEOS_PAR_SAISON } from './regles';
import { saisonDuBebe } from './saisons';

/** Le temps qu'il fait pendant une Journée : léger, il ne rend jamais malade. */
export const METEOS = ['soleil', 'nuages', 'pluie', 'neige'] as const;
export type Meteo = (typeof METEOS)[number];

/** Tire la Météo de la Journée selon la saison du Bébé (une saison dure environ 6 Journées). */
export function tirerLaMeteo(etat: EtatPartie): [Meteo, Hasard] {
  const possibles = METEOS_PAR_SAISON[saisonDuBebe(etat)];
  const [i, hasard] = tirerEntier(etat.hasard, possibles.length);
  return [possibles[i]!, hasard];
}

/** Commence la Journée sous sa Météo. */
export function avecLaMeteo(etat: EtatPartie): EtatPartie {
  const [meteo, hasard] = tirerLaMeteo(etat);
  return { ...etat, hasard, journee: { ...etat.journee, meteo } };
}
