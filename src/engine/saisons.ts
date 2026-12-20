/** Les saisons du Bébé (spec §6, Météo) : elles changent environ toutes les 6 Journées. */
import type { EtatPartie } from './etat';
import { JOURNEES_PAR_SAISON, SEMAINES_PAR_JOURNEE } from './regles';

export const SAISONS = ['printemps', 'ete', 'automne', 'hiver'] as const;
export type Saison = (typeof SAISONS)[number];

/** Mois (1 à 12) → saison, dans l'hémisphère nord. */
function saisonDuMois(mois: number): Saison {
  if (mois >= 3 && mois <= 5) return 'printemps';
  if (mois >= 6 && mois <= 8) return 'ete';
  if (mois >= 9 && mois <= 11) return 'automne';
  return 'hiver';
}

/**
 * Les saisons du Bébé : celle de sa Naissance, puis une nouvelle toutes les
 * JOURNEES_PAR_SAISON Journées de jeu. Sans date de Naissance, on part du printemps.
 */
export function saisonDuBebe(etat: EtatPartie): Saison {
  const date = etat.naissance.date;
  const depart = date === undefined ? 0 : SAISONS.indexOf(saisonDuMois(Number(date.slice(5, 7))));
  const journees = Math.floor(etat.bebe.ageSemaines / SEMAINES_PAR_JOURNEE);
  return SAISONS[(depart + Math.floor(journees / JOURNEES_PAR_SAISON)) % SAISONS.length]!;
}
