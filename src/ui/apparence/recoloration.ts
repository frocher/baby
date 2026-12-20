/**
 * Recoloration des calques gris du Bébé par gradient map (spec §12.2) : la luminance
 * de chaque pixel est envoyée sur une table de 256 couleurs tirée d'une palette de 5 tons.
 * Module pur : le canevas qui lit et écrit les pixels est dans `calques.ts`.
 */
import type { Apparence, ColorisDeTenue } from '../../engine';
import { PALETTES, PALETTES_DE_TENUE, type Palette } from './palettes';

export type NomDeCalque = 'corps' | 'tenue' | 'visage' | 'cheveux';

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
  palette: Palette;
}

/** Les 4 calques dans l'ordre d'empilement. Le sexe n'y entre pas : mêmes images pour tous. */
export function calquesDuBebe(apparence: Apparence, coloris: ColorisDeTenue = 'sauge'): CalqueColore[] {
  return [
    { calque: 'corps', palette: PALETTES.peau[apparence.peau] },
    { calque: 'tenue', palette: PALETTES_DE_TENUE[coloris] },
    { calque: 'visage', palette: PALETTES.yeux[apparence.yeux] },
    { calque: 'cheveux', palette: PALETTES.cheveux[apparence.cheveux] },
  ];
}

/** Mémorise un calcul asynchrone par clé : chaque calque n'est recoloré qu'une fois par palette. */
export function creerCache<T>(calculer: (cle: string) => Promise<T>): (cle: string) => Promise<T> {
  const enCache = new Map<string, Promise<T>>();
  return (cle) => {
    let resultat = enCache.get(cle);
    if (!resultat) {
      resultat = calculer(cle);
      enCache.set(cle, resultat);
    }
    return resultat;
  };
}
