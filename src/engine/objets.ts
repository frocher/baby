/**
 * Le catalogue des objets « du Bébé » (spec, section 7.1) : jouets, livres, doudous,
 * tenues et chaussures de marche. L'équipement est dans `boutique.ts`.
 */
import { rangDuStade, STADES, stadeDe, type Stade } from './age';
import type { EquipementId, Qualite } from './boutique';
import type { TresorId } from './cadeaux';
import type { Domaine, EtatPartie } from './etat';
import type { Meteo } from './meteo';
import { tirerEntier, type Hasard } from './hasard';
import { SAISONS, saisonDuBebe, type Saison } from './saisons';
import { varianteSansTirage } from './textes';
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

/** Le doudou tricoté par Mamie : un Trésor de famille (Cadeau de Rentrée), jamais en vente, mais un doudou comme les autres. */
export const DOUDOU_TRICOTE = 'doudouTricote' as const;

export type DoudouId = (typeof DOUDOUS)[number] | typeof DOUDOU_TRICOTE;

export function estDoudou(objet: string): objet is DoudouId {
  return (DOUDOUS as readonly string[]).includes(objet) || objet === DOUDOU_TRICOTE;
}

/** Le doudou du Trousseau de naissance. */
export const DOUDOU_DU_TROUSSEAU: DoudouId = 'doudouLapin';

/**
 * Le Doudou préféré, tiré à la Naissance parmi les doudous possédés (aucun tirage s'il n'y en a qu'un).
 * `null` si le Bébé n'a pas encore de doudou.
 */
export function tirerLeDoudouPrefere(objets: readonly ObjetId[], hasard: Hasard): [DoudouId | null, Hasard] {
  const doudous = objets.filter(estDoudou);
  if (doudous.length <= 1) return [doudous[0] ?? null, hasard];
  const [i, suivant] = tirerEntier(hasard, doudous.length);
  return [doudous[i]!, suivant];
}

/** Sel du tirage du Doudou préféré à l'achat d'un doudou (voir `varianteSansTirage`). */
const SEL_DU_DOUDOU_PREFERE = 0x5eed07;

/**
 * Le Doudou préféré après l'achat d'un doudou (spec §2) : un Bébé sans doudou adopte le premier ;
 * tant que le préféré est caché, le nouveau le devient avec une chance sur n (n doudous possédés
 * après l'achat), si bien qu'il reste tiré au hasard parmi tous ceux de la maison. Une fois découvert,
 * ou pendant un « doudou perdu », il ne change plus. Sans faire avancer le hasard de la partie.
 */
export function doudouPrefereApresLAchat(etat: Pick<EtatPartie, 'objets' | 'doudouPrefere' | 'doudouPrefereDecouvert' | 'hasard' | 'journee'>, doudou: DoudouId): DoudouId {
  if (etat.doudouPrefere === null) return doudou;
  if (etat.doudouPrefereDecouvert !== null || etat.journee.imprevu?.id === 'doudouPerdu') return etat.doudouPrefere;
  const n = etat.objets.filter(estDoudou).length + 1;
  return varianteSansTirage(etat.hasard, n, SEL_DU_DOUDOU_PREFERE + n) === n - 1 ? doudou : etat.doudouPrefere;
}

/** Une tenue existe pour une saison et un Stade, sans Qualité. */
export type TenueId = `tenue-${Saison}-${Stade}`;

export const TENUES: readonly TenueId[] = STADES.flatMap((stade) => SAISONS.map((saison): TenueId => `tenue-${saison}-${stade}`));

export function estTenue(objet: string): objet is TenueId {
  return (TENUES as readonly string[]).includes(objet);
}

export function saisonEtStadeDeLaTenue(tenue: TenueId): { saison: Saison; stade: Stade } {
  const [, saison, ...stade] = tenue.split('-');
  return { saison: saison as Saison, stade: stade.join('-') as Stade };
}

/** Les Coloris de tenue proposés à l'achat. */
export const COLORIS_DE_TENUE = ['sauge', 'ciel', 'coquelicot', 'moutarde', 'lavande', 'sable'] as const;
/** Les Coloris de tenue exclusifs, Cadeaux de Rentrée (#34) : utilisables dès qu'ils sont reçus. */
export const COLORIS_DE_TENUE_DE_CADEAU = ['bleu-canard', 'jaune-poussin', 'rose-bonbon', 'vert-pomme', 'prune', 'corail'] as const;
export type ColorisDeTenue = (typeof COLORIS_DE_TENUE)[number] | (typeof COLORIS_DE_TENUE_DE_CADEAU)[number];

/** Les Coloris de tenue au choix : ceux de la Boutique, puis ceux que la Famille a reçus en Cadeau. */
export function colorisDeTenueDisponibles(etat: Pick<EtatPartie, 'famille'>): ColorisDeTenue[] {
  return [...COLORIS_DE_TENUE, ...COLORIS_DE_TENUE_DE_CADEAU.filter((c) => etat.famille.cadeaux.includes(c))];
}

/** Les chaussures de marche, en vente dès « Premiers pas » : bonus à la Balade. */
export const CHAUSSURES_DE_MARCHE = 'chaussuresDeMarche' as const;
export type ChaussuresId = typeof CHAUSSURES_DE_MARCHE;

/** Une tenue d'un Stade passé est « trop petite » : elle reste dans l'armoire. */
export function tropPetite(etat: EtatPartie, tenue: TenueId): boolean {
  return rangDuStade(saisonEtStadeDeLaTenue(tenue).stade) < rangDuStade(stadeDe(etat));
}

/** Les tenues possédées à la taille du Bébé. */
function tenuesASaTaille(etat: EtatPartie): TenueId[] {
  const stade = stadeDe(etat);
  return objetsSortis(etat).filter((o): o is TenueId => estTenue(o) && saisonEtStadeDeLaTenue(o).stade === stade);
}

/**
 * Les tenues adaptées à la Météo du jour (spec §6) : chaude sous la neige, chaude ou de mi-saison
 * sous la pluie, légère au soleil (sauf en hiver) ; sous les nuages, ou avant que la Journée ait sa
 * Météo, la tenue de la saison.
 */
export function saisonsDesTenuesAdaptees(meteo: Meteo | null, saison: Saison): readonly Saison[] {
  switch (meteo) {
    case 'neige':
      return ['hiver'];
    case 'pluie':
      return ['automne', 'hiver'];
    case 'soleil':
      return saison === 'hiver' ? ['hiver'] : ['ete', 'printemps'];
    default:
      return [saison];
  }
}

function adaptees(etat: EtatPartie): readonly Saison[] {
  return saisonsDesTenuesAdaptees(etat.journee.meteo, saisonDuBebe(etat));
}

/** Ce que porte le Bébé : une tenue adaptée à la Météo s'il en a, sinon celle de la saison, sinon une autre à sa taille. */
export function tenuePortee(etat: EtatPartie): TenueId | undefined {
  const tenues = tenuesASaTaille(etat);
  const saison = saisonDuBebe(etat);
  const pourLaMeteo = adaptees(etat);
  return (
    tenues.find((t) => pourLaMeteo.includes(saisonEtStadeDeLaTenue(t).saison)) ??
    tenues.find((t) => saisonEtStadeDeLaTenue(t).saison === saison) ??
    tenues[0]
  );
}

export class ColorisImpossible extends Error {
  constructor(tenue: string) {
    super(tenue);
    this.name = 'ColorisImpossible';
  }
}

/** On ne change le Coloris que d'une tenue possédée, pour un Coloris disponible. */
export function colorisPossible(etat: EtatPartie, tenue: TenueId, coloris: ColorisDeTenue): boolean {
  return etat.objets.includes(tenue) && colorisDeTenueDisponibles(etat).includes(coloris);
}

/** Change le Coloris d'une tenue possédée, gratuitement et sans prendre de temps. */
export function changerDeColoris(etat: EtatPartie, tenue: TenueId, coloris: ColorisDeTenue): EtatPartie {
  if (!colorisPossible(etat, tenue, coloris)) throw new ColorisImpossible(tenue);
  return { ...etat, coloris: { ...etat.coloris, [tenue]: coloris } };
}

/** La tenue portée est adaptée à la Météo du jour : la Balade en profite. */
export function tenueAdaptee(etat: EtatPartie): boolean {
  const tenue = tenuePortee(etat);
  return tenue !== undefined && adaptees(etat).includes(saisonEtStadeDeLaTenue(tenue).saison);
}

/** Les objets possédés et sortis : un objet rangé n'est ni utilisé, ni proposé, ni porté. */
export function objetsSortis(etat: EtatPartie): ObjetId[] {
  return etat.objets.filter((objet) => !etat.ranges.includes(objet));
}

export function estRange(etat: EtatPartie, objet: ObjetId): boolean {
  return etat.ranges.includes(objet);
}

export class RangementImpossible extends Error {
  constructor(objet: string) {
    super(objet);
    this.name = 'RangementImpossible';
  }
}

/** On ne range qu'un objet possédé et encore sorti. */
export function rangementPossible(etat: EtatPartie, objet: ObjetId): boolean {
  return etat.objets.includes(objet) && !estRange(etat, objet);
}

/** On ne ressort qu'un objet rangé. */
export function sortiePossible(etat: EtatPartie, objet: ObjetId): boolean {
  return estRange(etat, objet);
}

/** Range un objet possédé : il reste à la Famille (ni revente ni destruction), sans servir. */
export function ranger(etat: EtatPartie, objet: ObjetId): EtatPartie {
  if (!rangementPossible(etat, objet)) throw new RangementImpossible(objet);
  return { ...etat, ranges: [...etat.ranges, objet] };
}

/** Ressort un objet rangé. */
export function sortir(etat: EtatPartie, objet: ObjetId): EtatPartie {
  if (!sortiePossible(etat, objet)) throw new RangementImpossible(objet);
  return { ...etat, ranges: etat.ranges.filter((o) => o !== objet) };
}

/** Tout objet durable que la Famille peut posséder : équipement, jouets et livres, doudous, tenues, chaussures, Trésors. */
export type ObjetId = EquipementId | JouetOuLivreId | DoudouId | TenueId | ChaussuresId | TresorId;
