/**
 * Recoloration d'une scène de Case par masques (spec §12.3, variante B′ du prototype #15).
 * Dans chaque masque (peau, cheveux, tenue, yeux), la luminance de la scène est étirée
 * (percentiles 2-98) puis envoyée sur la palette par gradient map. Module pur.
 */

/** Seuil au-delà duquel un pixel du masque compte pour la mesure de la zone. */
const DANS_LE_MASQUE = 200;
/** En deçà, le masque est considéré noir : le pixel n'est pas touché. */
const HORS_DU_MASQUE = 0.02;
/** La zone étirée part de l'ombre de la palette (1/4), l'encre restant aux traits de la scène. */
const DEBUT_DE_LA_RAMPE = 0.25;

function luminance(pixels: Uint8ClampedArray, i: number): number {
  return 0.3 * pixels[i]! + 0.59 * pixels[i + 1]! + 0.11 * pixels[i + 2]!;
}

/** Les luminances aux percentiles 2 et 98 de la scène, mesurées dans le masque. */
export function bornesDeLuminance(scene: Uint8ClampedArray, masque: Uint8ClampedArray): { bas: number; haut: number } {
  const histogramme = new Uint32Array(256);
  let total = 0;
  for (let i = 0; i < scene.length; i += 4) {
    if (masque[i]! > DANS_LE_MASQUE) {
      histogramme[Math.round(luminance(scene, i))]!++;
      total++;
    }
  }
  let bas = -1;
  let haut = -1;
  let cumul = 0;
  for (let v = 0; v < 256; v++) {
    cumul += histogramme[v]!;
    if (bas < 0 && cumul > total * 0.02) bas = v;
    if (haut < 0 && cumul >= total * 0.98) haut = v;
  }
  return { bas: Math.max(bas, 0), haut: haut < 0 ? 255 : haut };
}

/** Recolore en place les pixels RVBA de la scène couverts par le masque (même taille). */
export function recolorerDansLeMasque(scene: Uint8ClampedArray, masque: Uint8ClampedArray, table: Uint8ClampedArray): void {
  const { bas, haut } = bornesDeLuminance(scene, masque);
  const etendue = Math.max(1, haut - bas);
  for (let i = 0; i < scene.length; i += 4) {
    const a = masque[i]! / 255;
    if (a < HORS_DU_MASQUE) continue;
    const u = Math.min(1, Math.max(0, (luminance(scene, i) - bas) / etendue));
    const k = Math.round((DEBUT_DE_LA_RAMPE + (1 - DEBUT_DE_LA_RAMPE) * u) * 255) * 3;
    for (let canal = 0; canal < 3; canal++) {
      scene[i + canal] = scene[i + canal]! * (1 - a) + table[k + canal]! * a;
    }
  }
}
