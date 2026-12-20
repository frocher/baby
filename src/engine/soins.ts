import { rangDuStade, STADES, stadeDe, type Stade } from './age';
import type { TresorId } from './cadeaux';
import { couchesOuCulottes, qualiteDeLEmplacement, type Emplacement } from './boutique';
import {
  CHAUSSURES_DE_MARCHE,
  estDoudou,
  estJouetOuLivre,
  JOUETS_ET_LIVRES,
  objetsSortis,
  tenueAdaptee,
  type DoudouId,
  type JouetOuLivreId,
} from './objets';
import { clesDeTexteDeLaRentree, derniereJournee, faireLaRentree } from './rentree';
import type { Case, Consommable, Coucher, Domaine, Epanouissement, EtatPartie, Evenement, Expression, Jauges, Journee, SpecialeDuJournal } from './etat';
import { expressionDuBebe, facteurDeBienEtre, faireEpanouir, passerLesHeuresRestantes } from './epanouissement';
import { tirerEntier, type Hasard } from './hasard';
import { clesDeTexteDesPremieresFois, estDebloque, franchirUnePremiereFois } from './premieresFois';
import { clesDeTexteDesAnniversaires } from './rythme';
import { IDS_DES_IMPREVUS, IMPREVUS, repondreALImprevu, tirerUnImprevu, type EffetSurLImprevu, type ImprevuId } from './imprevus';
import {
  ACCELERATION_D_UN_IMPREVU,
  BAISSE_PAR_MINUTE,
  BONUS_DE_TENUE_ADAPTEE,
  BONUS_DE_LA_MARCHE,
  BONUS_DES_CHAUSSURES,
  BONUS_DES_MORCEAUX,
  BONUS_DE_PORTION,
  BONUS_DU_DOMAINE_PRINCIPAL,
  BONUS_DU_DOUDOU_PREFERE,
  CALIBRAGE_DES_SOINS,
  DEBUT_SOINS_DU_SOIR,
  ECART_DE_LA_JAUGE,
  EFFET_DE_L_EQUIPEMENT,
  EFFET_DU_SUPER_SANS_RACCOURCI,
  FACTEURS_DE_LASSITUDE,
  FATIGUE_PAR_STADE,
  FIN_JOURNEE,
  GAIN_D_UN_STADE_PASSE,
  GAIN_SANS_OBJET,
  GAIN_SELON_LA_QUALITE,
  MALUS_DE_TENUE_INADAPTEE,
  PORTIONS_PAR_AGE,
  RENDEMENT_DE_LA_DUREE,
} from './regles';
import { gainsSelonLaPersonnalite, tirerUnIndice, type TonDeLIndice } from './personnalite';
import { IDS_DES_PETITS_BONHEURS, PETITS_BONHEURS, tirerUnPetitBonheur, type PetitBonheurId } from './petitsBonheurs';
import { sceneDEvenement, sceneDuSoin } from './scenes';
import {
  paroleDuPalier,
  parolesDesStades,
  palierDuBebe,
  paliersDuStade,
  tirerSansRepeter,
  variantes,
  VARIANTES_D_UN_EVENEMENT,
  VARIANTES_D_UN_SOIN,
  type Palier,
} from './textes';

export type SoinId =
  | 'calin'
  | 'changer'
  | 'pot'
  | 'nourrir'
  | 'histoire'
  | 'jouer'
  | 'bain'
  | 'balade'
  | 'sieste'
  | 'coucher';

/** Ce qu'une Première fois débloque parmi les Soins et leurs options. */
export type Deblocage =
  /** « Premier mot » : le Pot. */
  | 'pot'
  /** « Première phrase » : les histoires longues. */
  | 'histoireLongue'
  /** « Mange à la cuillère tout seul » : Nourrir plus court. */
  | 'nourrirSeul'
  /** « Se lave les mains » : Bain plus court. */
  | 'seLaveLesMains'
  /** « Attrape un objet » : les jouets à saisir (Boutique). */
  | 'jouetsASaisir'
  /** « Première dent » : les aliments en morceaux. */
  | 'morceaux'
  /** « Premier babillage » : les comptines (Boutique). */
  | 'comptines'
  /** « Se tient assis » : la chaise haute (Boutique). */
  | 'chaiseHaute'
  /** « Quatre pattes » : les jeux d'exploration (Boutique). */
  | 'exploration'
  /** « Premiers pas » : la marche en balade. */
  | 'marcheEnBalade'
  /** « Premiers pas » : les chaussures de marche (Boutique). */
  | 'chaussuresDeMarche'
  /** « Premier gribouillage » : le dessin (Boutique). */
  | 'dessin'
  /** « Propre le jour » : les culottes à la place des couches. */
  | 'culottes';

/** Le lait, puis les 4 catégories d'aliments dès 6 mois. */
export type Aliment = 'lait' | 'legumes' | 'fruits' | 'feculents' | 'laitages';

const ALIMENTS: readonly Aliment[] = ['lait', 'legumes', 'fruits', 'feculents', 'laitages'];

/** Les choix du Parent à la seconde étape de la feuille de Soin. */
export interface OptionsDeSoin {
  /** Durée choisie, parmi celles proposées (Jouer, Sieste). */
  duree?: number;
  histoireLongue?: boolean;
  /**
   * Le jouet (Jouer) ou le livre (Histoire) utilisé, soumis à la Lassitude. Sans objet,
   * le Soin compte comme un jeu ou une histoire « sans rien », lassant lui aussi.
   */
  objet?: JouetOuLivreId;
  /** Le doudou qui accompagne le Câlin ou la Sieste ; le premier possédé par défaut. */
  doudou?: DoudouId;
  /** Ce que le Bébé mange (Nourrir) ; du lait par défaut. */
  aliment?: Aliment;
}

interface DefinitionSoin {
  /** Le Coucher : toujours possible, même après 20 h, et il termine la Journée. */
  termineLaJournee?: true;
  /** Le Soin reste verrouillé sans ce déblocage. */
  verrou?: Deblocage;
  /** Ce déblocage raccourcit le Soin à sa durée courte. */
  raccourci?: Deblocage;
  /** Le Soin utilise un jouet ou un livre, soumis à la Lassitude. */
  lassant?: 'jouet' | 'livre';
  /** Un doudou peut accompagner le Soin (Câlin, Sieste). */
  doudou?: true;
  /**
   * Le consommable dont le Soin utilise une unité : `aliment`, celui que le Parent choisit (Nourrir) ;
   * `couches`, des couches ou des culottes après « Propre le jour » (Changer).
   */
  consomme?: 'aliment' | 'couches' | 'toilette';
  /** Ce déblocage propose une version longue du Soin (l'histoire longue). */
  allonge?: Deblocage;
  /** Le Soin se donne dehors : sa scène dépend de la saison et la tenue compte (Balade). */
  dehors?: true;
  /** L'emplacement d'équipement dont le meilleur objet possédé sert au Soin. */
  emplacement?: Emplacement;
  /** Les Stades où le Soin peut se donner, s'ils ne le sont pas tous. */
  stades?: readonly Stade[];
  /**
   * Le Soin remonte cette Jauge : il ne fait progresser le Domaine lié qu'à la mesure de ce qui
   * manque à la Jauge (changer un Bébé déjà propre, nourrir un Bébé rassasié ne lui apprend rien).
   */
  jauge?: 'satiete' | 'proprete';
}

/** L'ordre des clés est celui de la grille des Soins. */
const SOINS: Record<SoinId, DefinitionSoin> = {
  calin: { doudou: true },
  changer: { consomme: 'couches', emplacement: 'tableALanger', jauge: 'proprete' },
  pot: { verrou: 'pot', emplacement: 'pot', stades: ['6-12', '12-18', '18-36'], jauge: 'proprete' },
  nourrir: { raccourci: 'nourrirSeul', consomme: 'aliment', emplacement: 'repas', jauge: 'satiete' },
  histoire: { lassant: 'livre', allonge: 'histoireLongue' },
  jouer: { lassant: 'jouet' },
  bain: { raccourci: 'seLaveLesMains', consomme: 'toilette', emplacement: 'baignoire', jauge: 'proprete' },
  balade: { emplacement: 'poussette', dehors: true },
  sieste: { emplacement: 'couchage', doudou: true },
  coucher: { termineLaJournee: true, emplacement: 'couchage' },
};

/** Ce que raconte une Case : un Soin, le Coucher forcé (le Bébé s'endort seul), un Événement ou une Case spéciale du Journal. */
type SujetDeCase = SoinId | 'coucherForce' | Evenement | SpecialeDuJournal;

/** Tous les Événements : les Imprévus de la Journée, le réveil nocturne, les Petits bonheurs. */
export const EVENEMENTS: readonly Evenement[] = [...IDS_DES_IMPREVUS, 'reveilNocturne', ...IDS_DES_PETITS_BONHEURS];

/** Les Cases spéciales posées dans le Journal. */
export const SPECIALES_DU_JOURNAL: readonly SpecialeDuJournal[] = ['colisDeMamie', 'rentree'];

function estUnSoin(sujet: SujetDeCase): sujet is SoinId {
  return sujet in SOINS;
}

/** Les Stades où le Soin se donne (le Pot attend « Premier mot », pas avant 6 mois). */
export function stadesDuSoin(soin: SoinId): readonly Stade[] {
  return SOINS[soin].stades ?? STADES;
}

/** Les bulles possibles d'une Case : celles du palier pour un Soin, celles de sa Parole pour le reste. */
function bullesDuSujet(sujet: SujetDeCase, palier: Palier): string[] {
  return estUnSoin(sujet)
    ? variantes(`case.${sujet}.${palier}.bulle`, VARIANTES_D_UN_SOIN)
    : variantes(`case.${sujet}.${paroleDuPalier(palier)}.bulle`, VARIANTES_D_UN_EVENEMENT);
}

/** Les Stades où peut arriver ce qui n'est pas un Soin. */
function stadesDuSujet(sujet: Exclude<SujetDeCase, SoinId | 'rentree'>): readonly Stade[] {
  if (sujet in IMPREVUS) return IMPREVUS[sujet as ImprevuId].condition.stades;
  if (sujet in PETITS_BONHEURS) return PETITS_BONHEURS[sujet as PetitBonheurId].stades;
  return STADES;
}

/** Les voix off possibles d'une Case : celles du Stade pour un Soin. */
function voixOffDuSujet(sujet: SujetDeCase, stade: Stade): string[] {
  return estUnSoin(sujet)
    ? variantes(`case.${sujet}.${stade}.voixOff`, VARIANTES_D_UN_SOIN)
    : variantes(`case.${sujet}.voixOff`, VARIANTES_D_UN_EVENEMENT);
}

/**
 * Les Trésors de famille apparaissent dans les textes des Cases (spec §8) : chacun a sa voix off,
 * qui rejoint celles de son Soin quand la Famille le possède (au plus une fois par Journée, comme
 * toute voix off). Le doudou tricoté par Mamie, lui, accompagne déjà les Câlins et les Siestes.
 */
export const SOIN_DU_TRESOR: Readonly<Record<Exclude<TresorId, 'doudouTricote'>, SoinId>> = {
  boiteAMusique: 'coucher',
  timbaleEnArgent: 'nourrir',
  couvertureEnPatchwork: 'sieste',
  chevalABascule: 'jouer',
  carillonEnBois: 'changer',
  livreDeMamie: 'histoire',
  malleAuxSouvenirs: 'calin',
};

function voixOffDesTresors(etat: Pick<EtatPartie, 'objets'>, sujet: SujetDeCase): string[] {
  return (Object.entries(SOIN_DU_TRESOR) as [TresorId, SoinId][])
    .filter(([tresor, soin]) => soin === sujet && etat.objets.includes(tresor))
    .map(([tresor]) => `case.tresor.${tresor}`);
}

const TONS: readonly TonDeLIndice[] = ['enthousiaste', 'boudeuse'];

/** La bulle qui trahit la Personnalité : une enthousiaste et une boudeuse par Soin, palier et Domaine lié. */
function cleDIndice(soin: SoinId, palier: Palier, ton: TonDeLIndice, domaine: Domaine): string {
  return `case.${soin}.${palier}.${ton}.${domaine}`;
}

/** Les Domaines que fait monter un Soin. */
function domainesDuSoin(soin: SoinId): Domaine[] {
  return Object.keys(CALIBRAGE_DES_SOINS[soin].gains) as Domaine[];
}

const BOUDERIES_DU_DOUDOU = variantes('case.doudouPerdu.boude', VARIANTES_D_UN_EVENEMENT);
const RETROUVAILLES_DU_DOUDOU = variantes('case.doudouRetrouve.voixOff', VARIANTES_D_UN_EVENEMENT);

/** Toutes les clés de texte de Case que le moteur peut émettre. */
export function clesDeTexteDesCases(): string[] {
  const desSoins = SOINS_DISPONIBLES.flatMap((soin) =>
    stadesDuSoin(soin).flatMap((stade) => [
      ...voixOffDuSujet(soin, stade),
      ...paliersDuStade(stade).flatMap((palier) => [
        ...bullesDuSujet(soin, palier),
        ...domainesDuSoin(soin).flatMap((domaine) => TONS.map((ton) => cleDIndice(soin, palier, ton, domaine))),
      ]),
    ]),
  );
  const desEvenements = (['coucherForce', 'colisDeMamie', ...EVENEMENTS] as const).flatMap((sujet) => [
    ...parolesDesStades(stadesDuSujet(sujet)).flatMap((parole) =>
      variantes(`case.${sujet}.${parole}.bulle`, VARIANTES_D_UN_EVENEMENT),
    ),
    ...voixOffDuSujet(sujet, '0-6'),
  ]);
  return [
    ...desSoins,
    ...desEvenements,
    ...BOUDERIES_DU_DOUDOU,
    ...RETROUVAILLES_DU_DOUDOU,
    ...Object.keys(SOIN_DU_TRESOR).map((tresor) => `case.tresor.${tresor}`),
    ...clesDeTexteDesPremieresFois(),
    ...clesDeTexteDesAnniversaires(),
    ...clesDeTexteDeLaRentree().filter((cle) => cle.startsWith('case.')),
  ];
}

export interface ResultatSoin {
  etat: EtatPartie;
  /** Les Cases ajoutées à la Planche par ce Soin (celle du Soin, puis celles des Événements qu'il déclenche). */
  cases: Case[];
}

/** Les Soins proposés au Parent, dans l'ordre de la grille. */
export const SOINS_DISPONIBLES = Object.keys(SOINS) as readonly SoinId[];

/** Les options que le Parent peut choisir pour ce Soin, à la seconde étape de la feuille. */
export interface ChoixDuSoin {
  /** Durées au choix, s'il y en a plusieurs. */
  durees: readonly number[];
  /** L'histoire longue est proposée. */
  histoireLongue: boolean;
  /** Aliments au choix (Nourrir, dès 6 mois). */
  aliments: readonly Aliment[];
  /** Les jouets (Jouer) ou les livres (Histoire) possédés ; le Parent peut aussi n'en prendre aucun. */
  objets: readonly JouetOuLivreId[];
  /** Les doudous possédés (Câlin, Sieste) ; le choix n'est proposé qu'à partir de deux. */
  doudous: readonly DoudouId[];
}

function doudousDuSoin(etat: EtatPartie, soin: SoinId): DoudouId[] {
  if (!SOINS[soin].doudou) return [];
  const doudous = objetsSortis(etat).filter(estDoudou);
  // Doudou perdu : le Câlin ne propose plus les doudous déjà essayés en vain.
  const cherche = etat.journee.imprevu?.id === 'doudouPerdu' && IMPREVUS.doudouPerdu.reponses.includes(soin);
  return cherche ? doudous.filter((doudou) => !etat.doudousEcartes.includes(doudou)) : doudous;
}

/** Le doudou pris si le Parent ne choisit pas : le premier possédé. */
export function doudouParDefaut(etat: EtatPartie, soin: SoinId): DoudouId | undefined {
  return doudousDuSoin(etat, soin)[0];
}

/** Les jouets ou les livres possédés que ce Soin peut utiliser. */
function objetsDuSoin(etat: EtatPartie, soin: SoinId): JouetOuLivreId[] {
  const famille = SOINS[soin].lassant;
  if (famille === undefined) return [];
  return objetsSortis(etat).filter((objet): objet is JouetOuLivreId => estJouetOuLivre(objet) && JOUETS_ET_LIVRES[objet].famille === famille);
}

export function choixDuSoin(etat: EtatPartie, soin: SoinId): ChoixDuSoin {
  return {
    durees: CALIBRAGE_DES_SOINS[soin].durees ?? [],
    histoireLongue: SOINS[soin].allonge !== undefined && estDebloque(etat, SOINS[soin].allonge),
    aliments: SOINS[soin].consomme === 'aliment' && estDebloque(etat, 'aliments') ? ALIMENTS : [],
    objets: objetsDuSoin(etat, soin),
    doudous: doudousDuSoin(etat, soin),
  };
}

/** Le Soin n'a aucune option à choisir : il se fait en un seul toucher. */
export function soinSansOption(etat: EtatPartie, soin: SoinId): boolean {
  const choix = choixDuSoin(etat, soin);
  return choix.durees.length === 0 && !choix.histoireLongue && choix.aliments.length === 0 && choix.objets.length === 0 && choix.doudous.length <= 1;
}

/** Le Soin n'est plus verrouillé (le Pot attend « Premier mot »). */
export function soinDebloque(etat: EtatPartie, soin: SoinId): boolean {
  const { verrou } = SOINS[soin];
  return verrou === undefined || etat.deblocages.includes(verrou);
}

function qualiteDeLEquipement(etat: EtatPartie, soin: SoinId) {
  const { emplacement } = SOINS[soin];
  return emplacement === undefined ? undefined : qualiteDeLEmplacement(etat, emplacement);
}

export function dureeDuSoin(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin = {}): number {
  const calibrage = CALIBRAGE_DES_SOINS[soin];
  const { raccourci } = SOINS[soin];
  if (options.duree !== undefined) return options.duree;
  if (options.histoireLongue && calibrage.dureeLongue !== undefined) return calibrage.dureeLongue;
  const court = raccourci !== undefined && calibrage.dureeCourte !== undefined && etat.deblocages.includes(raccourci);
  const duree = court ? (calibrage.dureeCourte ?? calibrage.duree) : calibrage.duree;
  if (qualiteDeLEquipement(etat, soin) !== 'super') return duree;
  // L'équipement super raccourcit le Soin, jamais sous la moitié de sa durée de base.
  const dureeSuper = (court ? calibrage.dureeCourteSuper : undefined) ?? calibrage.dureeSuper ?? duree;
  return Math.max(Math.min(dureeSuper, duree), Math.ceil(calibrage.duree / 2));
}

/** L'effet du Soin sur les Jauges selon l'équipement : un meilleur objet fait davantage remonter les Jauges. */
function effetEquipe(etat: EtatPartie, soin: SoinId): Partial<Jauges> {
  const { effet } = CALIBRAGE_DES_SOINS[soin];
  if (SOINS[soin].emplacement === undefined) return effet;
  const qualite = qualiteDeLEquipement(etat, soin) ?? 'aucune';
  const sansRaccourci = qualite === 'super' && CALIBRAGE_DES_SOINS[soin].dureeSuper === undefined;
  const facteur = sansRaccourci ? EFFET_DU_SUPER_SANS_RACCOURCI : EFFET_DE_L_EQUIPEMENT[qualite];
  return Object.fromEntries(
    Object.entries(effet).map(([jauge, valeur]) => [jauge, valeur > 0 ? valeur * facteur : valeur]),
  );
}

/** Le Doudou préféré donne un petit bonus d'amusement ; un autre doudou ne change rien. */
function effetAvecLeDoudou(etat: EtatPartie, effet: Partial<Jauges>, doudou: DoudouId | undefined): Partial<Jauges> {
  if (doudou === undefined || doudou !== etat.doudouPrefere) return effet;
  return { ...effet, amusement: (effet.amusement ?? 0) + BONUS_DU_DOUDOU_PREFERE };
}

/** Balade sans la tenue de la saison : un peu d'amusement en moins. */
function effetHabille(etat: EtatPartie, soin: SoinId, effet: Partial<Jauges>): Partial<Jauges> {
  if (!soinDehors(soin) || tenueAdaptee(etat)) return effet;
  return { ...effet, amusement: (effet.amusement ?? 0) - MALUS_DE_TENUE_INADAPTEE };
}

/**
 * La tenue adaptée rend la Balade plus profitable ; après « Premiers pas », le Bébé y marche (la
 * motricité y gagne) et ses chaussures de marche comptent (héritées plus tôt, elles attendent).
 */
function gainsDehors(etat: EtatPartie, gains: Partial<Epanouissement>): Partial<Epanouissement> {
  const marche = estDebloque(etat, 'marcheEnBalade');
  const tenue = tenueAdaptee(etat) ? BONUS_DE_TENUE_ADAPTEE : 1;
  const chaussures = marche && objetsSortis(etat).includes(CHAUSSURES_DE_MARCHE) ? BONUS_DES_CHAUSSURES : 1;
  const avecLaMarche = marche && gains.motricite !== undefined ? { ...gains, motricite: gains.motricite * BONUS_DE_LA_MARCHE } : gains;
  return multiplier(avecLaMarche, tenue * chaussures);
}

function optionsValides(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin): boolean {
  const choix = choixDuSoin(etat, soin);
  if (options.duree !== undefined && !choix.durees.includes(options.duree)) return false;
  if (options.histoireLongue && !choix.histoireLongue) return false;
  if (options.aliment !== undefined && options.aliment !== 'lait' && !choix.aliments.includes(options.aliment)) {
    return false;
  }
  if (options.objet !== undefined && !(choix.objets as readonly string[]).includes(options.objet)) return false;
  if (options.doudou !== undefined && !(choix.doudous as readonly string[]).includes(options.doudou)) return false;
  return true;
}

/**
 * Ce que le jouet ou le livre fait au gain : sa Qualité, un peu moins s'il est d'un Stade passé,
 * et davantage dans son Domaine principal. Sans objet, le gain est moindre.
 */
function gainsAvecLObjet(etat: EtatPartie, gains: Partial<Epanouissement>, objet: string | undefined): Partial<Epanouissement> {
  if (objet === undefined || !estJouetOuLivre(objet)) return multiplier(gains, GAIN_SANS_OBJET);
  const { qualite, stade, domaine } = JOUETS_ET_LIVRES[objet];
  const passe = rangDuStade(stade) < rangDuStade(stadeDe(etat));
  const facteur = GAIN_SELON_LA_QUALITE[qualite] * (passe ? GAIN_D_UN_STADE_PASSE : 1);
  const avecDomaine = { ...gains, [domaine]: (gains[domaine] ?? 0) * BONUS_DU_DOMAINE_PRINCIPAL };
  return multiplier(avecDomaine, facteur);
}

function multiplier(gains: Partial<Epanouissement>, facteur: number): Partial<Epanouissement> {
  return Object.fromEntries(Object.entries(gains).map(([domaine, gain]) => [domaine, gain * facteur]));
}

/**
 * Ce que le Bébé mange si le Parent ne choisit pas : du lait s'il en reste,
 * sinon le premier aliment proposé encore en stock.
 */
export function alimentParDefaut(etat: EtatPartie): Aliment {
  if (etat.stock.lait > 0) return 'lait';
  return choixDuSoin(etat, 'nourrir').aliments.find((aliment) => etat.stock[aliment] > 0) ?? 'lait';
}

/** Ce que mange le Bébé si le Soin le nourrit : l'aliment choisi, sinon celui par défaut. */
function alimentDuSoin(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin): Aliment | undefined {
  return SOINS[soin].consomme === 'aliment' ? (options.aliment ?? alimentParDefaut(etat)) : undefined;
}

/** Le Soin se donne dehors (Balade) : sa scène suit la saison, la tenue et les chaussures comptent. */
export function soinDehors(soin: SoinId): boolean {
  return SOINS[soin].dehors === true;
}

/** Le consommable que ce Soin utilise, s'il en utilise un. */
function consommableDuSoin(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin): Consommable | undefined {
  const { consomme } = SOINS[soin];
  if (consomme === 'aliment') return alimentDuSoin(etat, soin, options);
  if (consomme === 'couches') return couchesOuCulottes(etat);
  return consomme;
}

/** Ce que le Soin rend aux Jauges (hors baisse due au temps). */
export function effetDuSoin(soin: SoinId): Partial<Jauges> {
  return CALIBRAGE_DES_SOINS[soin].effet;
}

export function soinTermineLaJournee(soin: SoinId): boolean {
  return SOINS[soin].termineLaJournee === true;
}

export class SoinImpossible extends Error {
  constructor(soin: SoinId) {
    super(soin);
    this.name = 'SoinImpossible';
  }
}

/**
 * Un Soin est grisé s'il est verrouillé, si ses options ne sont pas proposées ou s'il
 * finirait après 20 h ; le Coucher reste toujours possible.
 */
export function soinPossible(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin = {}): boolean {
  if (etat.journee.terminee || etat.journee.apresLe !== undefined) return false;
  if (!soinDebloque(etat, soin) || !optionsValides(etat, soin, options)) return false;
  const consommable = consommableDuSoin(etat, soin, options);
  if (consommable !== undefined && etat.stock[consommable] < 1) return false;
  return SOINS[soin].termineLaJournee === true || etat.journee.minute + dureeDuSoin(etat, soin, options) <= FIN_JOURNEE;
}

export function appliquerSoin(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin = {}): ResultatSoin {
  if (!soinPossible(etat, soin, options)) throw new SoinImpossible(soin);
  const termineLaJournee = soinTermineLaJournee(soin);
  // Le soir de la dernière Journée, la scène de Rentrée remplace le Coucher.
  if (termineLaJournee && derniereJournee(etat.bebe.ageSemaines)) {
    const [rentree, caseDeRentree] = faireLaRentree(etat);
    return { etat: rentree, cases: [caseDeRentree] };
  }
  const duree = dureeDuSoin(etat, soin, options);
  const echelle = echelleDeLaDuree(soin, duree, options, RENDEMENT_DE_LA_DUREE);
  const doudou = options.doudou ?? doudouParDefaut(etat, soin);
  const reponse = repondreALImprevu(etat, soin, SOINS[soin].doudou ? doudou : undefined);
  const jauges = jaugesApresLeSoin(etat, soin, duree, echelle, doudou, reponse);
  const [caseDuSoin, hasard] = tirerLaCaseDuSoin(etat, soin, options, doudou, jauges, reponse);
  // L'Épanouissement croît comme la durée choisie : enchaîner des Soins courts n'est pas plus rentable.
  const progres = progresDuSoin(etat, soin, options, echelleDeLaDuree(soin, duree, options, 1), jauges);
  const consommable = consommableDuSoin(etat, soin, options);
  const minute = etat.journee.minute + duree;
  const apresLeSoin: EtatPartie = {
    ...etat,
    ...(reponse.doudouRetrouve && { doudouPrefereDecouvert: reponse.doudouRetrouve }),
    ...(reponse.doudouEcarte && { doudousEcartes: [...etat.doudousEcartes, reponse.doudouEcarte] }),
    hasard,
    mamie: { ...etat.mamie, soinsDonnes: etat.mamie.soinsDonnes + 1 },
    // Couché avant 20 h, le Bébé vit quand même les heures qui restaient à sa Journée.
    jauges: termineLaJournee ? passerLesHeuresRestantes(jauges, minute) : jauges,
    epanouissement: faireEpanouir(progres.epanouissement, reponse.bonus, 1),
    lassitude: progres.lassitude,
    stock: consommable === undefined ? etat.stock : { ...etat.stock, [consommable]: etat.stock[consommable] - 1 },
    journee: {
      ...sansImprevu(etat.journee),
      minute,
      terminee: termineLaJournee,
      coucher: termineLaJournee ? qualiteDuCoucher(etat.journee.journal) : null,
      journal: [...etat.journee.journal, caseDuSoin],
      // Un Imprévu encore en attente s'efface au Coucher.
      ...(reponse.imprevu && !termineLaJournee && { imprevu: reponse.imprevu }),
    },
  };
  const [apresLesEvenements, cases] = vivreLaSuiteDuSoin(apresLeSoin, caseDuSoin, { soin, objet: options.objet, duree });
  if (termineLaJournee || minute < FIN_JOURNEE) return { etat: apresLesEvenements, cases };
  return finirLaJourneeA20Heures(etat, apresLesEvenements, cases, jauges);
}

/** Jouer, la Sieste ou l'histoire longue plus longtemps : effet ou gain × (durée / durée de base) ^ rendement. */
function echelleDeLaDuree(soin: SoinId, duree: number, options: OptionsDeSoin, rendement: number): number {
  const choisie = options.duree !== undefined || options.histoireLongue;
  return choisie ? Math.pow(duree / CALIBRAGE_DES_SOINS[soin].duree, rendement) : 1;
}

/**
 * Les Jauges à la fin du Soin : leur baisse pendant sa durée (plus vite pour celle d'un Imprévu en
 * attente, et l'énergie selon le Stade), puis l'effet du Soin, de l'équipement, du doudou et de la tenue.
 */
function jaugesApresLeSoin(etat: EtatPartie, soin: SoinId, duree: number, echelle: number, doudou: DoudouId | undefined, reponse: EffetSurLImprevu): Jauges {
  const effet = effetHabille(etat, soin, effetAvecLeDoudou(etat, effetEquipe(etat, soin), doudou));
  const fatigue = FATIGUE_PAR_STADE[stadeDe(etat)];
  // Le Coucher efface l'Imprévu dès qu'il commence.
  return faireEvoluer(etat.jauges, duree, effet, echelle, fatigue, soinTermineLaJournee(soin) ? undefined : reponse.acceleree);
}

/** La Case du Soin : ses textes (bulle d'indice de Personnalité, Doudou perdu), l'aliment ou l'objet, la scène. */
function tirerLaCaseDuSoin(
  etat: EtatPartie,
  soin: SoinId,
  options: OptionsDeSoin,
  doudou: DoudouId | undefined,
  jauges: Jauges,
  reponse: EffetSurLImprevu,
): [Case, Hasard] {
  // Doudou perdu : les retrouvailles passent dans la voix off, la bouderie dans la bulle.
  const [tiree, apresCase] = tirerCase(etat, etat.hasard, etat.journee.minute, soin, expressionDuBebe(jauges), { soin }, {
    ...(reponse.doudouRetrouve && { voixOff: RETROUVAILLES_DU_DOUDOU }),
    ...(reponse.doudouEcarte && { bulles: BOUDERIES_DU_DOUDOU }),
  });
  // Doudou perdu a déjà sa bulle : la Personnalité ne s'y glisse pas.
  const [indice, hasard] =
    reponse.doudouRetrouve || reponse.doudouEcarte
      ? [undefined, apresCase]
      : tirerUnIndice(apresCase, etat.personnalite, domainesDuSoin(soin), stadeDe(etat));
  const aliment = alimentDuSoin(etat, soin, options);
  const objet = SOINS[soin].lassant ? options.objet : doudou;
  const vignette: Case = {
    ...tiree,
    ...(indice && { bulle: cleDIndice(soin, palierDuBebe(etat), indice.ton, indice.domaine) }),
    ...(aliment && { aliment }),
    ...(objet && { objet }),
    scene: sceneDuSoin(etat, soin, jauges),
  };
  return [vignette, hasard];
}

/**
 * L'Épanouissement gagné et la Lassitude après le Soin. Le Bien-être compte après le Soin :
 * remonter une Jauge basse n'est pas pénalisé.
 */
function progresDuSoin(
  etat: EtatPartie,
  soin: SoinId,
  options: OptionsDeSoin,
  echelle: number,
  jauges: Jauges,
): Pick<EtatPartie, 'epanouissement' | 'lassitude'> {
  const cle = SOINS[soin].lassant ? cleDeLassitude(soin, options.objet) : undefined;
  const utilisations = cle === undefined ? 0 : (etat.lassitude[cle] ?? 0);
  const facteur = echelle * facteurDeBienEtre(jauges) * facteurDeLassitude(utilisations);
  return {
    epanouissement: faireEpanouir(etat.epanouissement, gainsDuSoin(etat, soin, options), facteur),
    lassitude: cle === undefined ? etat.lassitude : { ...etat.lassitude, [cle]: utilisations + 1 },
  };
}

/** Les gains d'Épanouissement du Soin avant le Bien-être et la Lassitude : portions, objet, sortie, Jauge, Personnalité. */
function gainsDuSoin(etat: EtatPartie, soin: SoinId, options: OptionsDeSoin): Partial<Epanouissement> {
  const { gains } = CALIBRAGE_DES_SOINS[soin];
  const aliment = alimentDuSoin(etat, soin, options);
  const selonLesPortions = aliment && dansLesPortions(etat, aliment) ? { ...gains, alimentation: (gains.alimentation ?? 0) * BONUS_DE_PORTION } : gains;
  const enMorceaux =
    aliment && aliment !== 'lait' && estDebloque(etat, 'morceaux')
      ? { ...selonLesPortions, alimentation: (selonLesPortions.alimentation ?? 0) * BONUS_DES_MORCEAUX }
      : selonLesPortions;
  const avecObjet = SOINS[soin].lassant ? gainsAvecLObjet(etat, enMorceaux, options.objet) : enMorceaux;
  const dehors = soinDehors(soin) ? gainsDehors(etat, avecObjet) : avecObjet;
  return gainsSelonLaPersonnalite(selonLaJauge(etat, soin, dehors), etat.personnalite);
}

/** Après le Soin : peut-être une Première fois, puis, avant 20 h, un Imprévu et un Petit bonheur. */
function vivreLaSuiteDuSoin(etat: EtatPartie, caseDuSoin: Case, fait: { soin: SoinId; objet: string | undefined; duree: number }): [EtatPartie, Case[]] {
  const [avecPremiereFois, caseDePremiereFois] = franchirUnePremiereFois(etat);
  let apres = avecPremiereFois;
  const cases = caseDePremiereFois ? [caseDuSoin, caseDePremiereFois] : [caseDuSoin];
  if (apres.journee.minute < FIN_JOURNEE) {
    const [avecImprevu, caseDImprevu] = tirerUnImprevu(apres, fait);
    apres = avecImprevu;
    if (caseDImprevu) cases.push(caseDImprevu);
    const [avecPetitBonheur, caseDePetitBonheur] = tirerUnPetitBonheur(apres, fait.duree);
    apres = avecPetitBonheur;
    if (caseDePetitBonheur) cases.push(caseDePetitBonheur);
  }
  return [apres, cases];
}

/** Un Soin qui finit à 20 h : la Rentrée le soir de la dernière Journée, sinon le Bébé s'endort seul. */
function finirLaJourneeA20Heures(avant: EtatPartie, apres: EtatPartie, cases: Case[], jauges: Jauges): ResultatSoin {
  if (derniereJournee(avant.bebe.ageSemaines)) {
    const [rentree, caseDeRentree] = faireLaRentree(apres);
    return { etat: rentree, cases: [...cases, caseDeRentree] };
  }
  const minute = apres.journee.minute;
  const [tiree, hasard] = tirerCase(apres, apres.hasard, minute, 'coucherForce', expressionDuBebe(jauges), { soin: 'coucher' });
  const caseDuCoucher: Case = { ...tiree, scene: sceneDuSoin(avant, 'coucher', jauges, true) };
  return {
    etat: {
      ...apres,
      hasard,
      journee: { ...sansImprevu(apres.journee), terminee: true, coucher: 'force', journal: [...apres.journee.journal, caseDuCoucher] },
    },
    cases: [...cases, caseDuCoucher],
  };
}

/**
 * Tire la bulle puis la voix off d'une Case : l'ordre des tirages fait partie du déterminisme.
 * La voix off n'est jamais celle d'une Case déjà posée dans la Journée (tant qu'il en reste).
 * `textes` remplace les bulles ou les voix off possibles (Doudou perdu).
 */
export function tirerCase(
  etat: EtatPartie,
  hasard: Hasard,
  minute: number,
  sujet: SujetDeCase,
  expression: Expression,
  raconte: Pick<Case, 'soin' | 'evenement' | 'speciale'>,
  textes: { bulles?: readonly string[]; voixOff?: readonly string[] } = {},
): [Case, Hasard] {
  const bulles = textes.bulles ?? bullesDuSujet(sujet, palierDuBebe(etat));
  const voixOff = textes.voixOff ?? [...voixOffDuSujet(sujet, stadeDe(etat)), ...voixOffDesTresors(etat, sujet)];
  const [i, apresBulle] = tirerEntier(hasard, bulles.length);
  const dejaLues = etat.journee.journal.map((vignette) => vignette.voixOff);
  const [voix, apresVoixOff] = tirerSansRepeter(apresBulle, voixOff, dejaLues);
  return [{ minute, ...raconte, bulle: bulles[i]!, voixOff: voix, expression }, apresVoixOff];
}

/** La Case haute d'un Événement, à l'heure du Bébé : ses textes tirés et sa scène en portrait. */
export function tirerCaseDEvenement(etat: EtatPartie, hasard: Hasard, id: Evenement, expression: Expression): [Case, Hasard] {
  const [tiree, suivant] = tirerCase(etat, hasard, etat.journee.minute, id, expression, { evenement: id });
  return [{ ...tiree, scene: sceneDEvenement(id, stadeDe(etat)) }, suivant];
}

function sansImprevu(journee: Journee): Journee {
  const { imprevu: _efface, ...reste } = journee;
  return reste;
}

function qualiteDuCoucher(journal: readonly Case[]): Coucher {
  const soinsDuSoir = journal.some(
    (c) => c.soin !== undefined && c.minute >= DEBUT_SOINS_DU_SOIR && !SOINS[c.soin].termineLaJournee,
  );
  return soinsDuSoir ? 'soigne' : 'bacle';
}

function faireEvoluer(
  jauges: Jauges,
  duree: number,
  effet: Partial<Jauges>,
  echelle: number,
  fatigue: number,
  acceleree: keyof Jauges | undefined,
): Jauges {
  const baisse = (nom: keyof Jauges) =>
    BAISSE_PAR_MINUTE[nom] * (nom === 'energie' ? fatigue : 1) * (nom === acceleree ? ACCELERATION_D_UN_IMPREVU : 1);
  const suivante = (nom: keyof Jauges) => borner(jauges[nom] - baisse(nom) * duree + (effet[nom] ?? 0) * echelle);
  return {
    energie: suivante('energie'),
    satiete: suivante('satiete'),
    proprete: suivante('proprete'),
    amusement: suivante('amusement'),
  };
}

/** La portion du jour de cette catégorie n'est pas encore dépassée. */
function dansLesPortions(etat: EtatPartie, aliment: Aliment): boolean {
  const tranche = PORTIONS_PAR_AGE.filter(({ desSemaines }) => etat.bebe.ageSemaines >= desSemaines).at(-1);
  const recommandees = tranche?.portions[aliment] ?? 0;
  const mangees = etat.journee.journal.filter((vignette) => vignette.aliment === aliment).length;
  return mangees < recommandees;
}

/** Le Domaine que fait progresser un Soin qui remonte chaque Jauge. */
const DOMAINE_DE_LA_JAUGE = { satiete: 'alimentation', proprete: 'hygiene' } as const;

/**
 * Le gain du Domaine lié à la Jauge que remonte le Soin, à la mesure de ce qui lui manque : entier
 * quand la Jauge est à 100 − ECART_DE_LA_JAUGE ou moins, nul quand elle est pleine (#40).
 */
function selonLaJauge(etat: EtatPartie, soin: SoinId, gains: Partial<Epanouissement>): Partial<Epanouissement> {
  const { jauge } = SOINS[soin];
  if (jauge === undefined) return gains;
  const domaine = DOMAINE_DE_LA_JAUGE[jauge];
  const gain = gains[domaine];
  if (gain === undefined) return gains;
  const manque = Math.min(1, Math.max(0, (100 - etat.jauges[jauge]) / ECART_DE_LA_JAUGE));
  return { ...gains, [domaine]: gain * manque };
}

/** La clé de Lassitude d'un jouet ou d'un livre : `<soin>:<objet>`, ou `<soin>:` sans objet. */
export function cleDeLassitude(soin: SoinId, objet: string | undefined): string {
  return `${soin}:${objet ?? ''}`;
}

function facteurDeLassitude(utilisations: number): number {
  return FACTEURS_DE_LASSITUDE[Math.min(utilisations, FACTEURS_DE_LASSITUDE.length - 1)] ?? 1;
}

function borner(valeur: number): number {
  return Math.min(100, Math.max(0, valeur));
}
