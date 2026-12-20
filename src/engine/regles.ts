/**
 * Valeurs provisoires des règles. Le simulateur (#28) les réglera jusqu'à ce que
 * les cibles de calibrage passent : ne pas les considérer comme définitives.
 */
import type { Jauges } from './etat';

export const DEBUT_JOURNEE = 8 * 60;
export const FIN_JOURNEE = 20 * 60;

export const JAUGES_DE_NAISSANCE: Jauges = {
  energie: 80,
  satiete: 70,
  proprete: 90,
  amusement: 70,
};

/** Baisse de chaque Jauge par minute de l'heure du Bébé. */
export const BAISSE_PAR_MINUTE: Jauges = {
  energie: 0.05,
  satiete: 0.08,
  proprete: 0.06,
  amusement: 0.07,
};

/** Mamie met en évidence le Soin conseillé pour les premiers Soins du Parent. */
export const SOINS_GUIDES_PAR_MAMIE = 4;
