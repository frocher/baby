import type { Apparence } from './apparence';
import type { Famille } from './rentree';
import type { Hasard } from './hasard';
import type { ImprevuDeLaNuit, ImprevuEnAttente, ImprevuId } from './imprevus';
import type { Meteo } from './meteo';
import type { PetitBonheurId } from './petitsBonheurs';
import type { Personnalite } from './personnalite';
import type { PremiereFoisId, PremiereFoisVecue } from './premieresFois';
import type { Aliment, Deblocage, SoinId } from './soins';
import type { ColorisDeTenue, DoudouId, JouetOuLivreId, ObjetId, TenueId } from './objets';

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
  /**
   * Bébé suivant : le jour de jeu de la Rentrée de l'aîné. Sa première Journée ne s'ouvre qu'après,
   * le lendemain réel à 4 h (une seule Journée disponible à la fois) ; absent ensuite.
   */
  apresLe?: string;
  /** Comment le Bébé a été couché, une fois la Journée terminée. */
  coucher: Coucher | null;
  /** Le temps qu'il fait, tiré à l'ouverture de la Journée ; `null` avant. */
  meteo: Meteo | null;
  /** Case spéciale offerte en tête de la Planche (la Case de Mamie à la première Journée, les anniversaires). */
  ouverture?: CaseSpeciale;
  /** L'Imprévu qui attend sa réponse (#31) ; absent sinon. Il s'efface au Coucher. */
  imprevu?: ImprevuEnAttente;
}

/** Une Case hors Soin ; ses textes sont des clés de catalogue. */
export interface CaseSpeciale {
  recitatif: string;
  bulle: string;
  voixOff: string;
  /** Clé de la scène illustrée. */
  scene?: string;
}

/**
 * Un Coucher « soigné » suit des soins du soir ; « bâclé », il n'en a pas eu ;
 * « forcé », le Bébé s'est endormi seul (20 h, ou Journée laissée en plan jusqu'au lendemain).
 */
export type Coucher = 'soigne' | 'bacle' | 'force';

/** L'expression du Bébé : une Jauge à 0 % le fait pleurer (satiété, énergie) ou se mettre en colère (propreté, amusement). */
export type Expression = 'content' | 'pleurs' | 'colere';

/** Un Événement : un Imprévu (de la Journée ou de la nuit) ou un Petit bonheur. */
export type Evenement = ImprevuId | ImprevuDeLaNuit | PetitBonheurId;

/** Les Cases spéciales posées dans le Journal sans être ni un Soin ni un Événement. */
export type SpecialeDuJournal = 'colisDeMamie' | 'rentree';

/** Une vignette de la Planche. Les textes sont des clés de catalogue, traduites par l'interface. */
export interface Case {
  /** Heure du Bébé au début du Soin (ou à laquelle arrive la Case spéciale). */
  minute: number;
  /** Le Soin raconté ; absent de la grande Case d'une Première fois et d'une Case d'Événement. */
  soin?: SoinId;
  /** Grande Case d'une Première fois, posée juste après le Soin qui l'a déclenchée. */
  premiereFois?: PremiereFoisId;
  evenement?: Evenement;
  /** Case spéciale du Journal : le colis de Mamie, la scène de Rentrée. */
  speciale?: SpecialeDuJournal;
  /** Clé de la bulle du Bébé. */
  bulle: string;
  /** Clé de la voix off du Parent. */
  voixOff: string;
  /** L'expression du Bébé à la fin du Soin. */
  expression: Expression;
  /** Ce que le Bébé a mangé (Nourrir) : les portions du jour se comptent dans le Journal. */
  aliment?: Aliment;
  /** Le jouet, le livre ou le doudou du Soin (#30) ; son nom passe dans le texte de la Case. */
  objet?: JouetOuLivreId | DoudouId;
  /** Clé de la scène illustrée (Soin, Stade, saison, humeur), figée à la création de la Case. */
  scene?: string;
}

/** Un souvenir de l'Album : un Petit bonheur vécu, à l'âge où il est arrivé. */
export interface Souvenir {
  ageSemaines: number;
  case: Case;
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
   * Lassitude : nombre d'utilisations récentes de chaque jouet ou livre, par clé `<soin>:<objet>`
   * (`jouer:` ou `histoire:` pour un jeu ou une histoire « sans rien », lassants eux aussi ; voir
   * `cleDeLassitude`). Chaque nuit l'atténue : elle s'efface en 2 Journées environ.
   */
  lassitude: Record<string, number>;
  /** Les Sous du Parent. */
  sous: number;
  /** Les Premières fois vécues, dans l'ordre : l'Album les garde avec leur âge et leur Case. */
  premieresFois: PremiereFoisVecue[];
  /** Les souvenirs de l'Album : le premier Petit bonheur de chaque sorte, avec son âge et sa Case. */
  souvenirs: Souvenir[];
  /** Le Doudou préféré, une fois découvert par le Parent (Imprévu « doudou perdu ») ; `null` tant qu'il est caché. */
  doudouPrefereDecouvert: DoudouId | null;
  /**
   * Le Doudou préféré du Bébé, tiré à la Naissance parmi les doudous possédés et caché au Parent
   * (#30) ; `null` tant que le Bébé n'a aucun doudou (le premier acheté le devient).
   */
  doudouPrefere: DoudouId | null;
  /** Doudou perdu : les doudous déjà proposés en vain, que le Câlin ne propose plus pendant cet Imprévu. */
  doudousEcartes: DoudouId[];
  /** Nuits sans réveil nocturne depuis le dernier (ou depuis la Naissance). */
  nuitsCalmes: number;
  /** Les consommables en stock, à l'unité : un Soin en consomme une. */
  stock: Record<Consommable, number>;
  /** Les objets durables possédés, par identifiant : équipement, jouets, livres, doudous, tenues, chaussures. */
  objets: ObjetId[];
  /** Les objets possédés que le Parent a rangés : ils ne servent plus, jusqu'à ce qu'il les ressorte. */
  ranges: ObjetId[];
  /** Le Coloris de chaque tenue possédée (par identifiant de tenue). */
  coloris: Partial<Record<TenueId, ColorisDeTenue>>;
  /** Ce que la Naissance a figé, et la Case de naissance qui ouvre l'Album (hors de la Planche). */
  naissance: Naissance;
  mamie: Mamie;
  /** La Personnalité tirée à la Naissance (#32) : cachée au Parent jusqu'à la Rentrée. */
  personnalite: Personnalite;
  /** Les Petits bonheurs exclusifs débloqués (Cadeaux de Rentrée, #34), qui s'ajoutent à ceux de base. */
  petitsBonheursDebloques: PetitBonheurId[];
  /** La Rentrée du Bébé (#34), une fois sa dernière Journée finie ; `null` avant. */
  rentree: EtapeDeRentree | null;
  /** La Famille (#34) : les anciens Bébés et les Cadeaux de Rentrée reçus, transmis d'un Bébé à l'autre. */
  famille: Famille;
}

/**
 * La Rentrée se vit en deux temps : le Parent devine la Personnalité, puis reçoit le Bulletin
 * et ouvre ses paquets cadeaux un par un.
 */
export type EtapeDeRentree = { etape: 'devinette' } | { etape: 'bulletin'; paquetsOuverts: number };

/** Les lieux où Mamie glisse une réplique, une seule fois, à la première visite. */
export type LieuDeMamie = 'boutique' | 'album' | 'evenement';

/** Le guidage de Mamie pendant les premiers pas du Parent. */
export interface Mamie {
  /** Mamie ne guide que pendant la toute première Journée. */
  premiereJournee: boolean;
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

/**
 * Les consommables : couches (puis culottes après « Propre le jour »), lait, les 4 catégories
 * d'aliments et les produits de toilette (à l'unité : un Bain).
 */
export type Consommable = Aliment | 'couches' | 'culottes' | 'toilette';
