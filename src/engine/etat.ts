import type { Hasard } from './hasard';
import type { PremiereFoisId, PremiereFoisVecue } from './premieresFois';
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

/** L'expression du Bébé : une Jauge à 0 % le fait pleurer (faim, fatigue) ou se mettre en colère (couche sale, ennui). */
export type Expression = 'content' | 'pleurs' | 'colere';

/** Une vignette de la Planche (une entrée du Journal). Les textes sont des clés de catalogue, traduites par l'interface. */
export interface Case {
  /** Heure du Bébé au début du Soin (ou à laquelle arrive la Case spéciale). */
  minute: number;
  /** Le Soin raconté ; absent des Cases spéciales (Première fois, anniversaire). */
  soin?: SoinId;
  /** Grande Case d'une Première fois, posée juste après le Soin qui l'a déclenchée. */
  premiereFois?: PremiereFoisId;
  /** Case d'anniversaire (12 ou 24 mois), offerte en ouverture de Journée. */
  anniversaire?: 12 | 24;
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
  /** Les Sous du Parent. */
  sous: number;
  /** Les Premières fois vécues, dans l'ordre : l'Album les garde avec leur âge et leur Case. */
  premieresFois: PremiereFoisVecue[];
  /** Le Doudou préféré, une fois découvert par le Parent (Imprévu « doudou perdu ») ; `null` tant qu'il est caché. */
  doudouPrefere: string | null;
}
