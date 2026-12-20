import type { Hasard } from './hasard';
import type { Aliment, Deblocage, SoinId } from './soins';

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

/** Les 5 Domaines de l'Épanouissement. */
export type Domaine = 'alimentation' | 'hygiene' | 'curiosite' | 'langage' | 'motricite';

/** Le développement durable du Bébé ; le total est la somme des Domaines. */
export type Epanouissement = Record<Domaine, number>;

export interface Journee {
  /** Heure du Bébé, en minutes depuis minuit (8 h = 480). */
  minute: number;
  terminee: boolean;
  /** Le Journal de la Journée : ses Cases dans l'ordre, que l'interface affiche en Planche. */
  journal: Case[];
}

/** L'expression du Bébé : une Jauge à 0 % le fait pleurer (faim, fatigue) ou se mettre en colère (couche sale, ennui). */
export type Expression = 'content' | 'pleurs' | 'colere';

/** Une vignette de la Planche (une entrée du Journal). Les textes sont des clés de catalogue, traduites par l'interface. */
export interface Case {
  /** Heure du Bébé au début du Soin. */
  minute: number;
  soin: SoinId;
  /** Clé de la bulle du Bébé. */
  bulle: string;
  /** Clé de la voix off du Parent. */
  voixOff: string;
  /** L'expression du Bébé à la fin du Soin. */
  expression: Expression;
  /** Ce que le Bébé a mangé (Nourrir) : les portions du jour se comptent dans le Journal. */
  aliment?: Aliment;
}

export interface EtatPartie {
  version: 1;
  bebe: Bebe;
  journee: Journee;
  jauges: Jauges;
  /** État du générateur pseudo-aléatoire, sauvegardé avec la partie. */
  hasard: Hasard;
  /** Soins et options débloqués par les Premières fois (#33). */
  deblocages: Deblocage[];
  epanouissement: Epanouissement;
  /**
   * Lassitude : nombre d'utilisations récentes de chaque jouet ou livre (par identifiant d'objet).
   * La Journée suivante (#27) doit l'effacer en 2 Journées environ.
   */
  lassitude: Record<string, number>;
}
