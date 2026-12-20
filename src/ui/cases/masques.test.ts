import { describe, expect, it } from 'vitest';
import { etendrePalette } from '../apparence/recoloration';
import { bornesDeLuminance, recolorerDansLeMasque } from './masques';

/** Pixels RVBA gris opaques. */
const gris = (...valeurs: number[]) => new Uint8ClampedArray(valeurs.flatMap((v) => [v, v, v, 255]));
/** Une rampe noir → rouge pur, pour lire directement l'indice de palette dans le canal rouge. */
const RAMPE = etendrePalette(['#000000', '#400000', '#800000', '#c00000', '#ff0000']);

describe('Étirement de la luminance dans un masque', () => {
  it('ne regarde que les pixels blancs du masque', () => {
    const scene = gris(10, 100, 120, 250);
    const masque = gris(0, 255, 255, 0);

    expect(bornesDeLuminance(scene, masque)).toEqual({ bas: 100, haut: 120 });
  });

  it('écarte les 2 % les plus sombres et les 2 % les plus clairs', () => {
    // 100 pixels : un point noir et un point blanc isolés au milieu de gris de 60 à 157
    const valeurs = [0, ...Array.from({ length: 98 }, (_, i) => 60 + i), 255];
    const scene = gris(...valeurs);
    const masque = gris(...valeurs.map(() => 255));

    const { bas, haut } = bornesDeLuminance(scene, masque);

    expect(bas).toBeGreaterThanOrEqual(60);
    expect(haut).toBeLessThanOrEqual(157);
  });
});

describe('Recoloration d\'une scène dans un masque', () => {
  it('envoie la zone étirée de l\'ombre au blanc de la palette', () => {
    const scene = gris(100, 120, 140);
    const masque = gris(255, 255, 255);

    recolorerDansLeMasque(scene, masque, RAMPE);

    // le plus sombre de la zone prend l'ombre (1/4 de la rampe), le plus clair le blanc
    expect(scene[0]).toBeCloseTo(0x40, -1);
    expect(scene[8]).toBe(0xff);
    expect([scene[9], scene[10], scene[11]]).toEqual([0, 0, 255]);
  });

  it('ne touche pas la scène hors du masque', () => {
    const scene = gris(100, 120, 140);
    const masque = gris(255, 0, 255);

    recolorerDansLeMasque(scene, masque, RAMPE);

    expect([...scene.slice(4, 8)]).toEqual([120, 120, 120, 255]);
  });

  it('fond la couleur dans les bords gris du masque', () => {
    const scene = gris(100, 140, 140);
    const masque = gris(255, 255, 128);

    recolorerDansLeMasque(scene, masque, RAMPE);

    // à mi-masque, mi-chemin entre le gris d'origine et le blanc de la palette (rouge pur)
    expect(scene[8]).toBeCloseTo((140 + 255) / 2, -1);
    expect(scene[9]).toBeCloseTo(140 / 2, -1);
  });
});
