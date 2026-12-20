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
/** Ce qui arrive sans être un Soin et se raconte dans une Case (#31 y ajoutera Imprévus et Petits bonheurs). */
export type Evenement = 'colisDeMamie';

export interface Case {
  /** Heure du Bébé au début du Soin. */
  minute: number;
  /** Le Soin raconté ; absent pour une Case d'Événement. */
  soin?: SoinId;
  evenement?: Evenement;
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
  /** Les Sous du Parent, à dépenser à la Boutique. */
  sous: number;
  /** Les consommables en stock, à l'unité : un Soin en consomme une. */
  stock: Record<Consommable, number>;
  /** Les objets durables possédés, par identifiant (l'équipement ; #30 : jouets, livres, doudous, tenues). */
  objets: string[];
}

/** Les consommables : couches, lait, les 4 catégories d'aliments et les produits de toilette (à l'unité : un Bain). */
export type Consommable = Aliment | 'couches' | 'toilette';
