/**
 * Le catalogue des objets « du Bébé » (spec, section 7.1) : jouets, livres, doudous,
 * tenues et chaussures de marche. L'équipement est dans `boutique.ts`.
 */
import type { Stade } from './age';
import type { Qualite } from './boutique';
import type { Domaine } from './etat';
import { tirerEntier, type Hasard } from './hasard';
import type { Deblocage } from './soins';

export interface JouetOuLivre {
  famille: 'jouet' | 'livre';
  /** Le Stade où l'objet arrive en Boutique ; aux Stades suivants, il rapporte un peu moins. */
  stade: Stade;
  qualite: Qualite;
  /** Le Domaine principal : le Soin le fait progresser davantage. */
  domaine: Domaine;
  /** En vente seulement après la Première fois qui donne ce déblocage (tableau 7.2). */
  deblocage?: Deblocage;
}

/** Environ 6 jouets et 4 livres par Stade, chacun unique. L'ordre est celui de la Boutique. */
export const JOUETS_ET_LIVRES = {
  // 0-6
  hochet: { famille: 'jouet', stade: '0-6', qualite: 'simple', domaine: 'motricite' },
  mobileMusical: { famille: 'jouet', stade: '0-6', qualite: 'simple', domaine: 'curiosite' },
  miroirDEveil: { famille: 'jouet', stade: '0-6', qualite: 'simple', domaine: 'curiosite' },
  culbuto: { famille: 'jouet', stade: '0-6', qualite: 'bon', domaine: 'curiosite' },
  tapisDEveil: { famille: 'jouet', stade: '0-6', qualite: 'bon', domaine: 'motricite' },
  portiqueDEveil: { famille: 'jouet', stade: '0-6', qualite: 'super', domaine: 'motricite' },
  imagierEnTissu: { famille: 'livre', stade: '0-6', qualite: 'simple', domaine: 'curiosite' },
  livreDeBain: { famille: 'livre', stade: '0-6', qualite: 'simple', domaine: 'langage' },
  livreAToucher: { famille: 'livre', stade: '0-6', qualite: 'bon', domaine: 'curiosite' },
  livreSonore: { famille: 'livre', stade: '0-6', qualite: 'super', domaine: 'langage' },
  // 6-12 : jouets à saisir (« Attrape un objet »), jeux d'exploration (« Quatre pattes »), comptines (« Premier babillage »)
  balleSensorielle: { famille: 'jouet', stade: '6-12', qualite: 'simple', domaine: 'motricite', deblocage: 'jouetsASaisir' },
  cubesEnTissu: { famille: 'jouet', stade: '6-12', qualite: 'simple', domaine: 'motricite', deblocage: 'jouetsASaisir' },
  anneauxEmpilables: { famille: 'jouet', stade: '6-12', qualite: 'bon', domaine: 'curiosite', deblocage: 'jouetsASaisir' },
  tunnelDeJeu: { famille: 'jouet', stade: '6-12', qualite: 'simple', domaine: 'motricite', deblocage: 'exploration' },
  boiteAFormes: { famille: 'jouet', stade: '6-12', qualite: 'bon', domaine: 'curiosite', deblocage: 'exploration' },
  tableDActivites: { famille: 'jouet', stade: '6-12', qualite: 'super', domaine: 'curiosite', deblocage: 'exploration' },
  livreDeComptines: { famille: 'livre', stade: '6-12', qualite: 'simple', domaine: 'langage', deblocage: 'comptines' },
  comptinesAMimer: { famille: 'livre', stade: '6-12', qualite: 'bon', domaine: 'langage', deblocage: 'comptines' },
  comptinesAToucher: { famille: 'livre', stade: '6-12', qualite: 'bon', domaine: 'curiosite', deblocage: 'comptines' },
  comptinesSonores: { famille: 'livre', stade: '6-12', qualite: 'super', domaine: 'langage', deblocage: 'comptines' },
  // 12-18
  porteur: { famille: 'jouet', stade: '12-18', qualite: 'simple', domaine: 'motricite' },
  cubesEnBois: { famille: 'jouet', stade: '12-18', qualite: 'simple', domaine: 'curiosite' },
  xylophone: { famille: 'jouet', stade: '12-18', qualite: 'simple', domaine: 'curiosite' },
  chariotDeMarche: { famille: 'jouet', stade: '12-18', qualite: 'bon', domaine: 'motricite' },
  puzzleAEncastrer: { famille: 'jouet', stade: '12-18', qualite: 'bon', domaine: 'curiosite' },
  toboggan: { famille: 'jouet', stade: '12-18', qualite: 'super', domaine: 'motricite' },
  imagierDesMots: { famille: 'livre', stade: '12-18', qualite: 'simple', domaine: 'langage' },
  livreAFenetres: { famille: 'livre', stade: '12-18', qualite: 'bon', domaine: 'langage' },
  livreAnime: { famille: 'livre', stade: '12-18', qualite: 'bon', domaine: 'curiosite' },
  imagierGeant: { famille: 'livre', stade: '12-18', qualite: 'super', domaine: 'langage' },
  // 18-36 : le dessin (« Premier gribouillage »), les histoires longues (« Première phrase »)
  crayonsDeCire: { famille: 'jouet', stade: '18-36', qualite: 'simple', domaine: 'curiosite', deblocage: 'dessin' },
  pateAModeler: { famille: 'jouet', stade: '18-36', qualite: 'simple', domaine: 'curiosite', deblocage: 'dessin' },
  carnetDeColoriage: { famille: 'jouet', stade: '18-36', qualite: 'simple', domaine: 'langage', deblocage: 'dessin' },
  ardoiseMagique: { famille: 'jouet', stade: '18-36', qualite: 'bon', domaine: 'langage', deblocage: 'dessin' },
  peintureAuDoigt: { famille: 'jouet', stade: '18-36', qualite: 'bon', domaine: 'curiosite', deblocage: 'dessin' },
  chevaletDePeinture: { famille: 'jouet', stade: '18-36', qualite: 'super', domaine: 'curiosite', deblocage: 'dessin' },
  contesDuSoir: { famille: 'livre', stade: '18-36', qualite: 'simple', domaine: 'langage', deblocage: 'histoireLongue' },
  histoiresDuMonde: { famille: 'livre', stade: '18-36', qualite: 'bon', domaine: 'curiosite', deblocage: 'histoireLongue' },
  recueilDeFables: { famille: 'livre', stade: '18-36', qualite: 'bon', domaine: 'langage', deblocage: 'histoireLongue' },
  grandAlbumIllustre: { famille: 'livre', stade: '18-36', qualite: 'super', domaine: 'langage', deblocage: 'histoireLongue' },
} as const satisfies Record<string, JouetOuLivre>;

export type JouetOuLivreId = keyof typeof JOUETS_ET_LIVRES;

export function estJouetOuLivre(objet: string): objet is JouetOuLivreId {
  return Object.hasOwn(JOUETS_ET_LIVRES, objet);
}

/** Les doudous : sans Qualité, au même prix. Un doudou accompagne le Câlin et la Sieste. */
export const DOUDOUS = [
  'doudouLapin',
  'doudouOurs',
  'doudouChat',
  'doudouGirafe',
  'doudouElephant',
  'doudouMouton',
  'doudouChien',
  'doudouRenard',
] as const;

export type DoudouId = (typeof DOUDOUS)[number];

export function estDoudou(objet: string): objet is DoudouId {
  return (DOUDOUS as readonly string[]).includes(objet);
}

/** Le doudou du Trousseau de naissance. */
export const DOUDOU_DU_TROUSSEAU: DoudouId = 'doudouLapin';

/**
 * Le Doudou préféré, tiré à la Naissance parmi les doudous possédés (aucun tirage s'il n'y en a qu'un).
 * `null` si le Bébé n'a pas encore de doudou.
 */
export function tirerLeDoudouPrefere(objets: readonly string[], hasard: Hasard): [DoudouId | null, Hasard] {
  const doudous = objets.filter(estDoudou);
  if (doudous.length <= 1) return [doudous[0] ?? null, hasard];
  const [i, suivant] = tirerEntier(hasard, doudous.length);
  return [doudous[i]!, suivant];
}
