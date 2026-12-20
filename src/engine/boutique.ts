import { rangDuStade, stadeDe, stadeDuBebe } from './age';
import { expressionDuBebe } from './epanouissement';
import type { Consommable, EtatPartie } from './etat';
import {
  CHAUSSURES_DE_MARCHE,
  COLORIS_DE_TENUE,
  DOUDOU_TRICOTE,
  doudouPrefereApresLAchat,
  estDoudou,
  estJouetOuLivre,
  estTenue,
  JOUETS_ET_LIVRES,
  objetsSortis,
  saisonEtStadeDeLaTenue,
  type ChaussuresId,
  type ColorisDeTenue,
  type DoudouId,
  type JouetOuLivre,
  type JouetOuLivreId,
  type TenueId,
} from './objets';
import { estDebloque, type DeblocageParAge } from './premieresFois';
import { sceneSpeciale } from './scenes';
import { tirerCase, type Deblocage } from './soins';
import {
  BAINS_PAR_JOURNEE,
  COUCHES_PAR_JOURNEE,
  HAUSSE_DES_PRIX_PAR_STADE,
  JOURNEES_DU_PLEIN,
  LOTS,
  PORTIONS_PAR_AGE,
  PRIX_DE_L_EQUIPEMENT,
  PRIX_DES_JOUETS_ET_LIVRES,
  PRIX_D_UN_DOUDOU,
  PRIX_D_UNE_TENUE,
  PRIX_DES_CHAUSSURES,
  SEUIL_DU_RAPPEL,
} from './regles';

/** Un emplacement d'équipement par Soin (le couchage sert à la Sieste et au Coucher). */
export type Emplacement = 'couchage' | 'tableALanger' | 'baignoire' | 'repas' | 'poussette' | 'pot';

export type Qualite = 'simple' | 'bon' | 'super';

export interface Equipement {
  emplacement: Emplacement;
  qualite: Qualite;
  /** En vente après la Première fois qui donne ce déblocage, ou à partir de l'âge qui le donne (le lit). */
  deblocage?: Deblocage | DeblocageParAge;
  /** Trop petit une fois ce déblocage atteint (le berceau, au lit de 18 mois) : il ne sert plus. */
  jusquA?: DeblocageParAge;
}

/** Le catalogue de l'équipement (spec, section 7.1). L'ordre est celui de la Boutique. */
export const EQUIPEMENTS = {
  berceau: { emplacement: 'couchage', qualite: 'simple', jusquA: 'lit' },
  berceauABarreaux: { emplacement: 'couchage', qualite: 'bon', jusquA: 'lit' },
  berceauCododo: { emplacement: 'couchage', qualite: 'super', jusquA: 'lit' },
  litSimple: { emplacement: 'couchage', qualite: 'simple', deblocage: 'lit' },
  litABarrieres: { emplacement: 'couchage', qualite: 'bon', deblocage: 'lit' },
  litCabane: { emplacement: 'couchage', qualite: 'super', deblocage: 'lit' },
  matelasALanger: { emplacement: 'tableALanger', qualite: 'simple' },
  tableDeChange: { emplacement: 'tableALanger', qualite: 'bon' },
  tableALangerEquipee: { emplacement: 'tableALanger', qualite: 'super' },
  bassine: { emplacement: 'baignoire', qualite: 'simple' },
  baignoire: { emplacement: 'baignoire', qualite: 'bon' },
  baignoireTransat: { emplacement: 'baignoire', qualite: 'super' },
  biberon: { emplacement: 'repas', qualite: 'simple' },
  kitBiberons: { emplacement: 'repas', qualite: 'bon' },
  chauffeBiberon: { emplacement: 'repas', qualite: 'super' },
  chaiseHaute: { emplacement: 'repas', qualite: 'bon', deblocage: 'chaiseHaute' },
  chaiseHauteAPlateau: { emplacement: 'repas', qualite: 'super', deblocage: 'chaiseHaute' },
  echarpe: { emplacement: 'poussette', qualite: 'simple' },
  poussette: { emplacement: 'poussette', qualite: 'bon' },
  porteBebe: { emplacement: 'poussette', qualite: 'super' },
  petitPot: { emplacement: 'pot', qualite: 'simple', deblocage: 'pot' },
  potMusical: { emplacement: 'pot', qualite: 'bon', deblocage: 'pot' },
  reducteurMarchepied: { emplacement: 'pot', qualite: 'super', deblocage: 'pot' },
} as const satisfies Record<string, Equipement>;

export type EquipementId = keyof typeof EQUIPEMENTS;

/** Ce qui se vend à la Boutique : un lot de consommable, un équipement ou un objet du Bébé. */
export type Article = Consommable | EquipementId | JouetOuLivreId | DoudouId | TenueId | ChaussuresId;

/** Un article durable : on ne l'achète qu'une fois, puis on le possède (et on peut le ranger). */
export type ArticleDurable = Exclude<Article, Consommable>;

const QUALITES: readonly Qualite[] = ['simple', 'bon', 'super'];

function estEquipement(article: string): article is EquipementId {
  return Object.hasOwn(EQUIPEMENTS, article);
}

/** Les objets durables (équipement et objets du Bébé) ; les autres articles sont des consommables. */
export function estObjetDurable(article: Article): article is ArticleDurable {
  return estEquipement(article) || estJouetOuLivre(article) || estDoudou(article) || estTenue(article) || article === CHAUSSURES_DE_MARCHE;
}

function prixDeBase(article: Article): number {
  if (estEquipement(article)) return PRIX_DE_L_EQUIPEMENT[EQUIPEMENTS[article].qualite];
  if (estJouetOuLivre(article)) return PRIX_DES_JOUETS_ET_LIVRES[JOUETS_ET_LIVRES[article].qualite];
  if (estDoudou(article)) return PRIX_D_UN_DOUDOU;
  if (estTenue(article)) return PRIX_D_UNE_TENUE;
  if (article === CHAUSSURES_DE_MARCHE) return PRIX_DES_CHAUSSURES;
  return LOTS[article].prix;
}

/** Un équipement possédé ne sert qu'à partir de son déblocage (hérité d'un aîné, il attend), et jusqu'à ce qu'il soit trop petit. */
function utilisable(etat: EtatPartie, { deblocage, jusquA }: Equipement): boolean {
  return (deblocage === undefined || estDebloque(etat, deblocage)) && (jusquA === undefined || !estDebloque(etat, jusquA));
}

/** La Qualité du meilleur équipement possédé et utilisable pour cet emplacement, utilisé automatiquement. */
export function qualiteDeLEmplacement(etat: EtatPartie, emplacement: Emplacement): Qualite | undefined {
  const possedees = objetsSortis(etat)
    .filter((objet): objet is EquipementId => estEquipement(objet))
    .map((objet): Equipement => EQUIPEMENTS[objet])
    .filter((equipement) => equipement.emplacement === emplacement && utilisable(etat, equipement))
    .map((equipement) => QUALITES.indexOf(equipement.qualite));
  return possedees.length > 0 ? QUALITES[Math.max(...possedees)] : undefined;
}



export const CONSOMMABLES: readonly Consommable[] = [
  'couches',
  'lait',
  'legumes',
  'fruits',
  'feculents',
  'laitages',
  'toilette',
  'culottes',
];

/** Ce que le Bébé utilise de ce consommable en une Journée, à son âge (0 : inutile à ce Stade). */
export function besoinParJournee(ageSemaines: number, consommable: Consommable): number {
  if (consommable === 'couches' || consommable === 'culottes') return COUCHES_PAR_JOURNEE[stadeDuBebe(ageSemaines)];
  if (consommable === 'toilette') return BAINS_PAR_JOURNEE;
  const tranche = PORTIONS_PAR_AGE.filter(({ desSemaines }) => ageSemaines >= desSemaines).at(-1);
  return tranche?.portions[consommable] ?? 0;
}

/** Couches jusqu'à « Propre le jour », culottes ensuite : Changer utilise l'un ou l'autre. */
export function couchesOuCulottes(etat: EtatPartie): 'couches' | 'culottes' {
  return estDebloque(etat, 'culottes') ? 'culottes' : 'couches';
}

/** Ce que ce Bébé utilise du consommable en une Journée (0 : inutile pour lui). */
function besoinDuBebe(etat: EtatPartie, consommable: Consommable): number {
  if ((consommable === 'couches' || consommable === 'culottes') && consommable !== couchesOuCulottes(etat)) return 0;
  return besoinParJournee(etat.bebe.ageSemaines, consommable);
}

/** Nombre de Journées que le stock permet de tenir ; `undefined` si le consommable est inutile au Stade. */
export function journeesRestantes(etat: EtatPartie, consommable: Consommable): number | undefined {
  const besoin = besoinDuBebe(etat, consommable);
  return besoin > 0 ? Math.floor(etat.stock[consommable] / besoin) : undefined;
}

/** Le prix d'un article au Stade du Bébé : +25 % par Stade. */
export function prix(etat: EtatPartie, article: Article): number {
  const base = prixDeBase(article);
  const rang = rangDuStade(stadeDe(etat));
  return Math.round(base * Math.pow(1 + HAUSSE_DES_PRIX_PAR_STADE, rang));
}

/**
 * L'article est en vente : les consommables utiles au Stade (les aliments dès 6 mois),
 * l'équipement, les jouets et les livres arrivés avec leur Stade ou leur Première fois
 * (tableau 7.2) ; un jouet ou un livre d'un Stade passé reste en vente.
 */
export function enVente(etat: EtatPartie, article: Article): boolean {
  if (estEquipement(article)) {
    return utilisable(etat, EQUIPEMENTS[article]);
  }
  if (estJouetOuLivre(article)) {
    const { stade, deblocage }: JouetOuLivre = JOUETS_ET_LIVRES[article];
    const arrive = rangDuStade(stade) <= rangDuStade(stadeDe(etat));
    return arrive && (deblocage === undefined || estDebloque(etat, deblocage));
  }
  if (estDoudou(article)) return article !== DOUDOU_TRICOTE;
  // Une tenue ne se vend qu'à la taille du Bébé.
  if (estTenue(article)) return saisonEtStadeDeLaTenue(article).stade === stadeDe(etat);
  if (article === CHAUSSURES_DE_MARCHE) return estDebloque(etat, 'chaussuresDeMarche');
  return besoinDuBebe(etat, article) > 0;
}

/** L'objet durable est déjà possédé : on ne l'achète qu'une fois (ni usure, ni revente). */
export function possede(etat: EtatPartie, article: Article): boolean {
  return estObjetDurable(article) && etat.objets.includes(article);
}

export function achatPossible(etat: EtatPartie, article: Article): boolean {
  return enVente(etat, article) && !possede(etat, article) && etat.sous >= prix(etat, article);
}

export class AchatImpossible extends Error {
  constructor(article: Article) {
    super(article);
    this.name = 'AchatImpossible';
  }
}

export interface OptionsDAchat {
  /** Le Coloris d'une tenue ; le premier de la palette par défaut. */
  coloris?: ColorisDeTenue;
}

/** Achète un article : livré tout de suite, sans consommer de temps de la Journée. */
export function acheter(etat: EtatPartie, article: Article, { coloris }: OptionsDAchat = {}): EtatPartie {
  if (!achatPossible(etat, article)) throw new AchatImpossible(article);
  const sous = etat.sous - prix(etat, article);
  if (estObjetDurable(article)) {
    const doudouPrefere = estDoudou(article) ? doudouPrefereApresLAchat(etat, article) : etat.doudouPrefere;
    const avecColoris = estTenue(article) ? { coloris: { ...etat.coloris, [article]: coloris ?? COLORIS_DE_TENUE[0] } } : {};
    return { ...etat, sous, objets: [...etat.objets, article], doudouPrefere, ...avecColoris };
  }
  return { ...etat, sous, stock: { ...etat.stock, [article]: etat.stock[article] + LOTS[article].unites } };
}

/** Les consommables utiles au Stade dont il reste moins de 2 Journées : Mamie le rappelle dans une bulle. */
export function consommablesARacheter(etat: EtatPartie): Consommable[] {
  return CONSOMMABLES.filter((c) => {
    const restantes = journeesRestantes(etat, c);
    return restantes !== undefined && restantes < SEUIL_DU_RAPPEL;
  });
}

/**
 * « Refaire le plein » : de quoi tenir environ 5 Journées de chaque consommable utile au Stade.
 * Si les Sous manquent, un lot de chaque à tour de rôle, tant que c'est possible.
 */
export function refaireLePlein(etat: EtatPartie): EtatPartie {
  const manque = (courant: EtatPartie, c: Consommable) =>
    courant.stock[c] < besoinDuBebe(courant, c) * JOURNEES_DU_PLEIN;
  let courant = etat;
  for (;;) {
    const avant = courant;
    for (const c of CONSOMMABLES) {
      if (enVente(courant, c) && manque(courant, c) && achatPossible(courant, c)) courant = acheter(courant, c);
    }
    if (courant === avant) return courant;
  }
}

/** Les consommables essentiels : sans eux, le Bébé ne peut être ni changé ni nourri. */
const ESSENTIELS: readonly Consommable[] = ['couches', 'culottes', 'lait', 'legumes', 'fruits', 'feculents', 'laitages'];

/**
 * Au début d'une Journée : si un consommable essentiel manque pour la Journée et que les Sous
 * ne suffisent pas à le racheter, Mamie dépose un colis de dépannage (une Journée de chaque
 * essentiel qui manque), mis en scène par une Case. On n'est jamais bloqué faute de Sous.
 */
export function colisDeMamie(etat: EtatPartie): EtatPartie {
  const age = etat.bebe.ageSemaines;
  const manquants = ESSENTIELS.filter((c) => etat.stock[c] < besoinDuBebe(etat, c));
  const lotsNecessaires = (c: Consommable) =>
    Math.ceil((besoinDuBebe(etat, c) - etat.stock[c]) / LOTS[c].unites);
  const cout = manquants.reduce((total, c) => total + lotsNecessaires(c) * prix(etat, c), 0);
  if (manquants.length === 0 || cout <= etat.sous) return etat;
  const stock = { ...etat.stock };
  for (const c of manquants) stock[c] = besoinDuBebe(etat, c);
  const [vignette, hasard] = tirerCase(etat, etat.hasard, etat.journee.minute, 'colisDeMamie', expressionDuBebe(etat.jauges), {
    speciale: 'colisDeMamie',
  });
  const scene = sceneSpeciale({ type: 'colisDeMamie', id: stadeDuBebe(age) });
  return { ...etat, stock, hasard, journee: { ...etat.journee, journal: [...etat.journee.journal, { ...vignette, scene }] } };
}
