import { describe, expect, it } from 'vitest';
import { PEAUX } from '../../engine';
import { PALETTES, paletteDePeauEnScene } from './palettes';

function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return 0.3 * ((n >> 16) & 0xff) + 0.59 * ((n >> 8) & 0xff) + 0.11 * (n & 0xff);
}

describe('Peau dans les scènes des Cases', () => {
  // Mesuré sur les scènes du Stade 0-6 : 50 à 70 % de la peau tombe dans le dernier quart de la rampe.
  // Monter jusqu'au blanc des calques y donne une peau foncée cendrée, marbrée.
  it.each(['foncee', 'tres-foncee'] as const)('la peau %s monte vers un reflet de peau, pas vers le blanc', (peau) => {
    const [, , , lumiere, reflet] = paletteDePeauEnScene(peau);

    expect(luminance(reflet)).toBeGreaterThan(luminance(lumiere));
    expect(luminance(reflet)).toBeLessThan(160);
  });

  it('garde les tons d\'ombre, de base et de lumière des calques', () => {
    for (const peau of PEAUX) {
      expect(paletteDePeauEnScene(peau).slice(0, 4)).toEqual(PALETTES.peau[peau].slice(0, 4));
    }
  });

  it('laisse le blanc aux calques, où il peint la couche-culotte', () => {
    expect(PALETTES.peau['tres-foncee'][4]).toBe('#f3ece4');
    expect(PALETTES.peau.foncee[4]).toBe('#f3ece4');
  });
});
