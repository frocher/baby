import type { Hasard } from './hasard';
import type { SoinId } from './soins';

export type Sexe = 'fille' | 'garcon';

export interface ChoixDeNaissance {
  prenom: string;
  sexe: Sexe;
}

export interface Bebe {
  prenom: string;
  sexe: Sexe;
  ageSemaines: number;
}

/** Les 4 besoins immédiats du Bébé, en pourcentage (0 à 100). */
export interface Jauges {
  energie: number;
  satiete: number;
  proprete: number;
  amusement: number;
}

export interface Journee {
  /** Heure du Bébé, en minutes depuis minuit (8 h = 480). */
  minute: number;
  terminee: boolean;
  /** Le Journal de la Journée : ses Cases dans l'ordre, que l'interface affiche en Planche. */
  journal: Case[];
  /**
   * Jour de jeu (date locale décalée de 4 h, « AAAA-MM-JJ ») où la Journée a commencé ;
   * `null` tant que le Parent ne l'a pas encore ouverte.
   */
  jour: string | null;
  /** Comment le Bébé a été couché, une fois la Journée terminée. */
  coucher: Coucher | null;
}

/**
 * Un Coucher « soigné » suit des soins du soir ; « bâclé », il n'en a pas eu ;
 * « forcé », le Bébé s'est endormi seul (20 h, ou Journée laissée en plan jusqu'au lendemain).
 */
export type Coucher = 'soigne' | 'bacle' | 'force';

/** Une vignette de la Planche (une entrée du Journal). Les textes sont des clés de catalogue, traduites par l'interface. */
export interface Case {
  /** Heure du Bébé au début du Soin. */
  minute: number;
  soin: SoinId;
  /** Clé de la bulle du Bébé. */
  bulle: string;
  /** Clé de la voix off du Parent. */
  voixOff: string;
}

export interface EtatPartie {
  version: 1;
  bebe: Bebe;
  journee: Journee;
  jauges: Jauges;
  /** État du générateur pseudo-aléatoire, sauvegardé avec la partie. */
  hasard: Hasard;
}
