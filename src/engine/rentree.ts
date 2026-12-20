/**
 * La Rentrée (spec, section 5.3) : à 36 mois, le Bébé part à l'école. Elle est annoncée la veille ;
 * la dernière Journée se termine par la scène de Rentrée à la place du Coucher.
 */
import { ageDuBebe } from './age';
import type { DoudouId } from './objets';
import { recevoir, tirerLesCadeaux, type CadeauRecu, type CadeauId } from './cadeaux';
import { epanouissementTotal } from './epanouissement';
import type { Bebe, Case, CaseSpeciale, Epanouissement, EtatPartie, Journee, Naissance, Souvenir } from './etat';
import type { Personnalite } from './personnalite';
import type { PremiereFoisVecue } from './premieresFois';
import { PRIME_DE_RENTREE, SEMAINES_PAR_JOURNEE, SEUILS_DES_MENTIONS } from './regles';
import type { Hasard } from './hasard';
import { sceneSpeciale } from './scenes';
import { variantes, varianteSansTirage, VARIANTES_D_UN_EVENEMENT } from './textes';

/** Les 4 Mentions, de la plus douce à la plus haute : aucune n'est dévalorisante. */
export const MENTIONS = ['aSonRythme', 'bienDansSesChaussons', 'pleinDeCuriosite', 'pretAConquerirLeMonde'] as const;
export type Mention = (typeof MENTIONS)[number];

/** Le bilan remis à la Rentrée. */
export interface Bulletin {
  epanouissement: Epanouissement;
  /** La Personnalité révélée. */
  personnalite: Personnalite;
  /** Ce que le Parent avait deviné. */
  devinette: Personnalite;
  /** Domaines favorisé et freiné tous deux devinés. */
  devinee: boolean;
  mention: Mention;
  /** La prime de Rentrée versée. */
  prime: number;
  /** Les paquets, dans l'ordre d'ouverture. */
  cadeaux: CadeauRecu[];
}

/** Un ancien Bébé de la Famille : son Album et son Bulletin restent consultables. */
export interface AncienBebe {
  bebe: Bebe;
  naissance: Naissance;
  premieresFois: PremiereFoisVecue[];
  souvenirs: Souvenir[];
  doudouPrefereDecouvert: DoudouId | null;
  bulletin: Bulletin;
}

/** Les anciens Bébés du Parent, du premier au plus récent, et les Cadeaux de Rentrée déjà reçus. */
export interface Famille {
  bebes: AncienBebe[];
  cadeaux: CadeauId[];
}

export const FAMILLE_VIDE: Famille = { bebes: [], cadeaux: [] };

/** La Mention d'un Épanouissement total. */
export function mentionDe(total: number): Mention {
  if (total >= SEUILS_DES_MENTIONS.pretAConquerirLeMonde) return 'pretAConquerirLeMonde';
  if (total >= SEUILS_DES_MENTIONS.pleinDeCuriosite) return 'pleinDeCuriosite';
  if (total >= SEUILS_DES_MENTIONS.bienDansSesChaussons) return 'bienDansSesChaussons';
  return 'aSonRythme';
}

/** 1 Cadeau de base, +1 par niveau de Mention au-dessus d'« À son rythme », +1 si la Personnalité est devinée. */
function nombreDeCadeaux(mention: Mention, devinee: boolean): number {
  return 1 + MENTIONS.indexOf(mention) + (devinee ? 1 : 0);
}

/**
 * « Devine sa Personnalité » : la devinette du Parent révèle la Personnalité et établit le Bulletin.
 * Le Bébé rejoint la Famille ; la prime et les Cadeaux sont acquis tout de suite (les paquets
 * s'ouvrent ensuite un par un). Une seule devinette par Rentrée.
 */
export function deviner(etat: EtatPartie, devinette: Personnalite): EtatPartie {
  if (etat.rentree?.etape !== 'devinette') return etat;
  const mention = mentionDe(epanouissementTotal(etat.epanouissement));
  const devinee = devinette.favorise === etat.personnalite.favorise && devinette.freine === etat.personnalite.freine;
  const [cadeaux, hasard] = tirerLesCadeaux(etat, nombreDeCadeaux(mention, devinee));
  const bulletin: Bulletin = {
    epanouissement: { ...etat.epanouissement },
    personnalite: { ...etat.personnalite },
    devinette: { ...devinette },
    devinee,
    mention,
    prime: PRIME_DE_RENTREE[mention],
    cadeaux,
  };
  const ancien: AncienBebe = {
    bebe: { ...etat.bebe },
    naissance: etat.naissance,
    premieresFois: etat.premieresFois,
    souvenirs: etat.souvenirs,
    doudouPrefereDecouvert: etat.doudouPrefereDecouvert,
    bulletin,
  };
  const recu: EtatPartie = {
    ...etat,
    hasard,
    sous: etat.sous + bulletin.prime,
    famille: { ...etat.famille, bebes: [...etat.famille.bebes, ancien] },
    rentree: { etape: 'bulletin', paquetsOuverts: 0 },
  };
  return cadeaux.reduce(recevoir, recu);
}

/** Le Bulletin de la Rentrée en cours, une fois la Personnalité devinée. */
export function bulletinDeRentree(etat: EtatPartie): Bulletin | undefined {
  return etat.rentree?.etape === 'bulletin' ? etat.famille.bebes.at(-1)?.bulletin : undefined;
}

/** Ouvre le paquet suivant. */
export function ouvrirUnPaquet(etat: EtatPartie): EtatPartie {
  const bulletin = bulletinDeRentree(etat);
  if (!bulletin || etat.rentree?.etape !== 'bulletin' || etat.rentree.paquetsOuverts >= bulletin.cadeaux.length) return etat;
  return { ...etat, rentree: { etape: 'bulletin', paquetsOuverts: etat.rentree.paquetsOuverts + 1 } };
}

/** Âge de la Rentrée, en mois. */
export const AGE_DE_LA_RENTREE = 36;

/** La dernière Journée : le lendemain, le Bébé aurait 36 mois (≈ 78 Journées depuis la Naissance). */
export function derniereJournee(ageSemaines: number): boolean {
  return ageDuBebe(ageSemaines + SEMAINES_PAR_JOURNEE).mois >= AGE_DE_LA_RENTREE;
}

/** La Journée d'avant la dernière, qui s'ouvre sur l'annonce de la Rentrée. */
export function veilleDeLaRentree(ageSemaines: number): boolean {
  return !derniereJournee(ageSemaines) && derniereJournee(ageSemaines + SEMAINES_PAR_JOURNEE);
}

/** La Case d'annonce, en tête de la Planche de la veille (3 variantes). */
export function caseDeLaVeille(variante: number): CaseSpeciale {
  return {
    recitatif: 'rentree.veille.recitatif',
    bulle: `rentree.veille.bulle.${variante + 1}`,
    voixOff: `rentree.veille.voixOff.${variante + 1}`,
    scene: sceneSpeciale({ type: 'rentree' }),
  };
}

/** Sel de la variante de la veille de Rentrée (voir `varianteSansTirage`). */
export const SEL_DE_LA_VEILLE = 0x5eed35;

/** Sel de la variante de la scène de Rentrée, choisie sans faire avancer le hasard. */
const SEL_DE_LA_RENTREE = 0x5eed34;

/** La scène de Rentrée, qui clôt la dernière Journée. */
function caseDeRentree(minute: number, hasard: Hasard): Case {
  const n = varianteSansTirage(hasard, VARIANTES_D_UN_EVENEMENT, SEL_DE_LA_RENTREE) + 1;
  return {
    minute,
    speciale: 'rentree',
    bulle: `case.rentree.bulle.${n}`,
    voixOff: `case.rentree.voixOff.${n}`,
    expression: 'content',
    scene: sceneSpeciale({ type: 'rentree' }),
  };
}

/** Les clés de texte de la Rentrée que le moteur peut émettre. */
export function clesDeTexteDeLaRentree(): string[] {
  return [
    'rentree.veille.recitatif',
    ...variantes('rentree.veille.bulle', VARIANTES_D_UN_EVENEMENT),
    ...variantes('rentree.veille.voixOff', VARIANTES_D_UN_EVENEMENT),
    ...variantes('case.rentree.bulle', VARIANTES_D_UN_EVENEMENT),
    ...variantes('case.rentree.voixOff', VARIANTES_D_UN_EVENEMENT),
  ];
}

/**
 * Termine la dernière Journée par la scène de Rentrée : plus aucun Soin n'est possible,
 * le Parent passe à la devinette. `journee` est la Journée telle qu'elle finit (sans Coucher).
 */
export function faireLaRentree(etat: EtatPartie, journee: Journee = etat.journee): [EtatPartie, Case] {
  const { imprevu: _efface, ...reste } = journee;
  const vignette = caseDeRentree(journee.minute, etat.hasard);
  return [
    { ...etat, rentree: { etape: 'devinette' }, journee: { ...reste, terminee: true, coucher: null, journal: [...journee.journal, vignette] } },
    vignette,
  ];
}
