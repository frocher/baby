/**
 * Recoloration des calques gris du Bébé par gradient map (spec §12.2) : la luminance
 * de chaque pixel est envoyée sur une table de 256 couleurs tirée d'une palette de 5 tons.
 * Module pur : le canevas qui lit et écrit les pixels est dans `calques.ts`.
 */
import type { Apparence, ColorisDeTenue, Stade } from '../../engine';
import { PALETTES, PALETTES_DE_TENUE, type Palette } from './palettes';

export const NOMS_DE_CALQUE = ['corps', 'tenue', 'visage', 'cheveux'] as const;
export type NomDeCalque = (typeof NOMS_DE_CALQUE)[number];

/** Les 6 expressions des calques du Bébé (spec §12.2). */
export const EXPRESSIONS_DE_CALQUE = ['content', 'rigole', 'pleure', 'dort', 'boude', 'surpris'] as const;
export type ExpressionDeCalque = (typeof EXPRESSIONS_DE_CALQUE)[number];

/** Comment se présente le Bébé en calques : son Stade (son allure) et son expression. */
export interface PoseDuBebe {
  stade: Stade;
  expression: ExpressionDeCalque;
}

/** Les Stades dont les calques de production existent, pour les 6 expressions. */
const STADES_PRODUITS: readonly Stade[] = ['0-6', '6-12', '12-18'];

/**
 * Les poses dont les calques de production existent (`public/calques/<stade>/<expression>/`).
 * Pour les Stades pas encore produits (#43), les 4 calques gris du prototype (#14) servent à toutes.
 */
export const POSES_PRODUITES: ReadonlySet<string> = new Set(
  STADES_PRODUITS.flatMap((stade) => EXPRESSIONS_DE_CALQUE.map((expression) => `${stade}/${expression}`)),
);

/** Le fichier d'un calque pour cette pose : celui de la pose s'il est produit, sinon celui du prototype. */
export function fichierDuCalque(calque: NomDeCalque, pose?: PoseDuBebe, produites: ReadonlySet<string> = POSES_PRODUITES): string {
  const dossier = pose && `${pose.stade}/${pose.expression}`;
  return dossier && produites.has(dossier) ? `calques/${dossier}/${calque}.webp` : `calques/${calque}.webp`;
}

function enRvb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

/** Étend 5 tons, répartis de 0 à 255, à une table RVB de 256 entrées (768 octets). */
export function etendrePalette(palette: Palette): Uint8ClampedArray {
  const tons = palette.map(enRvb);
  const table = new Uint8ClampedArray(256 * 3);
  const intervalles = tons.length - 1;
  for (let gris = 0; gris < 256; gris++) {
    const position = (gris / 255) * intervalles;
    const i = Math.min(Math.floor(position), intervalles - 1);
    const t = position - i;
    const [de, vers] = [tons[i], tons[i + 1]] as [[number, number, number], [number, number, number]];
    for (let canal = 0; canal < 3; canal++) {
      table[gris * 3 + canal] = Math.round(de[canal]! + (vers[canal]! - de[canal]!) * t);
    }
  }
  return table;
}

/** Recolore des pixels RVBA en place ; l'alpha reste celui du calque. */
export function recolorerPixels(pixels: Uint8ClampedArray, table: Uint8ClampedArray): void {
  for (let i = 0; i < pixels.length; i += 4) {
    const gris = Math.round(0.3 * pixels[i]! + 0.59 * pixels[i + 1]! + 0.11 * pixels[i + 2]!);
    pixels[i] = table[gris * 3]!;
    pixels[i + 1] = table[gris * 3 + 1]!;
    pixels[i + 2] = table[gris * 3 + 2]!;
  }
}

export interface CalqueColore {
  calque: NomDeCalque;
  /** Chemin du calque gris (WebP sans perte), relatif à la base de l'application. */
  fichier: string;
  palette: Palette;
}

/**
 * Les 4 calques dans l'ordre d'empilement, pour cette pose (Stade et expression). Le sexe n'y
 * entre pas : mêmes images pour tous.
 */
export function calquesDuBebe(
  apparence: Apparence,
  coloris: ColorisDeTenue = 'sauge',
  pose?: PoseDuBebe,
  produites: ReadonlySet<string> = POSES_PRODUITES,
): CalqueColore[] {
  const calque = (nom: NomDeCalque, palette: Palette): CalqueColore => ({ calque: nom, fichier: fichierDuCalque(nom, pose, produites), palette });
  return [
    calque('corps', PALETTES.peau[apparence.peau]),
    calque('tenue', PALETTES_DE_TENUE[coloris]),
    calque('visage', PALETTES.yeux[apparence.yeux]),
    calque('cheveux', PALETTES.cheveux[apparence.cheveux]),
  ];
}

/**
 * Mémorise un calcul asynchrone par clé : chaque calque n'est recoloré qu'une fois par palette.
 * Un échec (réseau coupé) n'est pas retenu : la demande suivante réessaie.
 */
export function creerCache<T>(calculer: (cle: string) => Promise<T>): (cle: string) => Promise<T> {
  const enCache = new Map<string, Promise<T>>();
  return (cle) => {
    let resultat = enCache.get(cle);
    if (!resultat) {
      resultat = calculer(cle);
      enCache.set(cle, resultat);
      resultat.catch(() => enCache.delete(cle));
    }
    return resultat;
  };
}
