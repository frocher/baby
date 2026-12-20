/**
 * Les textes des Cases (spec, section 12.4) : le moteur choisit des clés de catalogue, jamais
 * du texte. Convention des clés :
 * - Soin : `case.<soin>.<palier>.bulle.<1..6>` et `case.<soin>.<stade>.voixOff.<1..6>` ;
 *   indice de Personnalité `case.<soin>.<palier>.<enthousiaste|boudeuse>.<domaine>` ;
 * - Événement et Case spéciale : `case.<sujet>.<langage>.bulle.<1..3>` (Langage : babillage, mots ou
 *   phrases, seulement ceux des Stades où le sujet arrive) et `case.<sujet>.voixOff.<1..3>`.
 * Le palier d'une bulle suit le langage du Bébé : babillage avant 12 mois (Stades 0-6 et 6-12),
 * mots ensuite, phrases après « Première phrase ».
 *
 * Choisir une variante ne consomme jamais plus de tirages qu'avant : les séquences du hasard
 * (graines des e2e, calibrage) restent les mêmes quand on ajoute des variantes.
 */
import { STADES, stadeDe, type Stade } from './age';
import type { EtatPartie } from './etat';
import { tirerEntier, type Hasard } from './hasard';

/** Le registre d'une bulle : le Stade, ou les phrases une fois « Première phrase » vécue. */
export type Palier = Stade | 'phrases';

export const PALIERS: readonly Palier[] = [...STADES, 'phrases'];

/**
 * Le langage d'une bulle d'Événement ou de Case spéciale : 3 variantes par langage suffisent là
 * où un Soin en a 6 par palier.
 */
export type Langage = 'babillage' | 'mots' | 'phrases';

export function langageDuPalier(palier: Palier): Langage {
  if (palier === 'phrases') return 'phrases';
  return palier === '0-6' || palier === '6-12' ? 'babillage' : 'mots';
}

/** Les langages qu'un Bébé peut parler à ces Stades. */
export function langagesDesStades(stades: readonly Stade[]): Langage[] {
  return [...new Set(stades.flatMap(paliersDuStade).map(langageDuPalier))];
}

/** Variantes de bulle par palier et de voix off par Stade, pour chaque Soin. */
export const VARIANTES_D_UN_SOIN = 6;

/** Variantes de bulle et de voix off d'un Événement ou d'une Case spéciale. */
export const VARIANTES_D_UN_EVENEMENT = 3;

export function palierDuBebe(etat: Pick<EtatPartie, 'bebe' | 'premieresFois'>): Palier {
  if (etat.premieresFois.some((p) => p.id === 'premierePhrase')) return 'phrases';
  return stadeDe(etat);
}

/** Les paliers d'un Stade : 18-36 peut passer aux phrases. */
export function paliersDuStade(stade: Stade): Palier[] {
  return stade === '18-36' ? ['18-36', 'phrases'] : [stade];
}

/** Les clés numérotées `<prefixe>.1` à `<prefixe>.<n>`. */
export function variantes(prefixe: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => `${prefixe}.${i + 1}`);
}

/**
 * Tire une clé parmi celles qui ne sont pas déjà vues (un seul tirage, quel que soit leur nombre).
 * Si toutes ont déjà servi, la dernière vue est seulement écartée.
 */
export function tirerSansRepeter(hasard: Hasard, cles: readonly string[], dejaVues: readonly string[]): [string, Hasard] {
  const neuves = cles.filter((cle) => !dejaVues.includes(cle));
  const derniere = [...dejaVues].reverse().find((cle) => cles.includes(cle));
  const candidates = neuves.length > 0 ? neuves : cles.length > 1 ? cles.filter((cle) => cle !== derniere) : cles;
  const [i, suivant] = tirerEntier(hasard, candidates.length);
  return [candidates[i]!, suivant];
}

/**
 * Une variante tirée à graine sans faire avancer le hasard : pour les Cases spéciales (Première fois,
 * anniversaire, Trousseau) dont un tirage supplémentaire décalerait toute la suite de la partie.
 * Le sel décorrèle la variante du prochain vrai tirage.
 */
export function varianteSansTirage(hasard: Hasard, n: number, sel: number): number {
  return tirerEntier((hasard ^ sel) >>> 0, n)[0];
}
