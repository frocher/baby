/**
 * La table de calibrage : toutes les valeurs chiffrées des règles, en un seul endroit.
 * Ce sont des valeurs provisoires ; le simulateur (#28) les réglera jusqu'à ce que
 * les cibles de calibrage passent (spec, section 16).
 */
import type { Jauges } from './etat';
import type { SoinId } from './soins';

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

export interface CalibrageSoin {
  /** Durée de base, en minutes de l'heure du Bébé. */
  duree: number;
  /** Durées au choix du Parent (Jouer, Sieste) ; la première est celle par défaut. */
  durees?: readonly number[];
  /** Durée après la Première fois qui raccourcit le Soin (Nourrir, Bain). */
  dureeCourte?: number;
  /** Durée de l'histoire longue. */
  dureeLongue?: number;
  /** Effet sur les Jauges pour la durée de base, après leur baisse pendant le Soin. */
  effet: Partial<Jauges>;
}

export const CALIBRAGE_DES_SOINS: Record<SoinId, CalibrageSoin> = {
  calin: { duree: 10, effet: { amusement: 15, energie: 2 } },
  changer: { duree: 15, effet: { proprete: 60 } },
  pot: { duree: 10, effet: { proprete: 40 } },
  nourrir: { duree: 30, dureeCourte: 20, effet: { satiete: 45, proprete: -10 } },
  histoire: { duree: 20, dureeLongue: 40, effet: { amusement: 10, energie: 3 } },
  jouer: { duree: 15, durees: [15, 30, 60], effet: { amusement: 25, energie: -8 } },
  bain: { duree: 30, dureeCourte: 20, effet: { proprete: 50, amusement: 10 } },
  balade: { duree: 60, effet: { amusement: 25, energie: -10 } },
  sieste: { duree: 60, durees: [60, 90, 120], effet: { energie: 35 } },
  // Le rituel du soir ; la nuit et ses effets sur la Journée suivante viennent avec #27.
  coucher: { duree: 30, effet: {} },
};

/**
 * Quand le Parent choisit une durée plus longue (Jouer, Sieste, histoire longue),
 * l'effet croît moins vite que la durée : effet × (durée / durée de base) ^ exposant.
 */
export const RENDEMENT_DE_LA_DUREE = 0.75;
