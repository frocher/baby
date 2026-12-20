import type { Apparence } from './apparence';
import type { Hasard } from './hasard';
import type { SoinId } from './soins';

export type Sexe = 'fille' | 'garcon';

export interface ChoixDeNaissance {
  prenom: string;
  sexe: Sexe;
  /** Peau, cheveux et yeux ; l'apparence par défaut si le Parent n'en choisit pas. */
  apparence?: Apparence;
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
  /** Case spéciale en tête de la Planche (la Case de Mamie à la première Journée). */
  ouverture?: CaseSpeciale;
}

/** Une Case hors Soin ; ses textes sont des clés de catalogue. */
export interface CaseSpeciale {
  recitatif: string;
  bulle: string;
  voixOff: string;
}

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
  /** Ce que la Naissance a figé, et la Case de naissance qui ouvre l'Album (hors de la Planche). */
  naissance: Naissance;
  mamie: Mamie;
}

/** Les lieux où Mamie glisse une réplique, une seule fois, à la première visite. */
export type LieuDeMamie = 'boutique' | 'album' | 'evenement';

/** Le guidage de Mamie pendant les premiers pas du Parent. */
export interface Mamie {
  /** Réglage « guidage de Mamie ». */
  guidage: boolean;
  /** Soins donnés depuis la Naissance : Mamie conseille les premiers. */
  soinsDonnes: number;
  /** Lieux déjà visités, où Mamie ne reparle plus. */
  lieuxVisites: LieuDeMamie[];
}

export interface Naissance {
  apparence: Apparence;
  /** Date réelle de la Naissance (AAAA-MM-JJ, heure locale), fournie par l'application. */
  date?: string;
  /** Clé de texte du premier cri. */
  cri: string;
}
