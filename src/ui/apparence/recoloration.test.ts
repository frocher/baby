import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHEVEUX, PEAUX, YEUX, type Stade } from '../../engine';
import { PALETTES } from './palettes';
import { calquesDuBebe, creerCache, etendrePalette, recolorerPixels, type ExpressionDeCalque } from './recoloration';

const PUBLIC = join(import.meta.dirname, '../../../public');
const EXPRESSIONS: ExpressionDeCalque[] = ['content', 'rigole', 'pleure', 'dort', 'boude', 'surpris'];
const STADES_ILLUSTRES: Stade[] = ['0-6', '6-12', '12-18'];

const NOIR_BLANC = ['#000000', '#400000', '#800000', '#c00000', '#ffffff'] as const;

describe('Gradient map : palette de 5 couleurs étendue à 256', () => {
  it('donne une table de 256 couleurs RVB', () => {
    expect(etendrePalette(NOIR_BLANC)).toHaveLength(256 * 3);
  });

  it('commence par l\'encre et finit par le blanc', () => {
    const table = etendrePalette(NOIR_BLANC);

    expect([...table.slice(0, 3)]).toEqual([0, 0, 0]);
    expect([...table.slice(255 * 3)]).toEqual([255, 255, 255]);
  });

  it('interpole entre les tons voisins', () => {
    const table = etendrePalette(NOIR_BLANC);

    // le gris 32 tombe à mi-chemin entre l'encre (0) et l'ombre (0x40)
    expect(table[32 * 3]).toBeCloseTo(0x20, -1);
    // le gris médian tombe sur la base
    expect(table[128 * 3]).toBeCloseTo(0x80, -1);
  });
});

describe('Recoloration des pixels', () => {
  it('envoie chaque gris sur la table et garde la transparence', () => {
    const table = etendrePalette(['#000000', '#000000', '#00ff00', '#000000', '#ff0000']);
    const pixels = new Uint8ClampedArray([255, 255, 255, 40, 128, 128, 128, 0]);

    recolorerPixels(pixels, table);

    // le blanc devient rouge, le gris médian prend la base (vert), l'alpha ne bouge pas
    expect([...pixels.slice(0, 4)]).toEqual([255, 0, 0, 40]);
    expect(pixels[5]).toBeGreaterThan(250);
    expect([pixels[4], pixels[6], pixels[7]]).toEqual([0, 0, 0]);
  });
});

describe('Calques du Bébé', () => {
  it('a une palette de 5 tons pour chaque peau, cheveux et yeux', () => {
    for (const [famille, ids] of [['peau', PEAUX], ['cheveux', CHEVEUX], ['yeux', YEUX]] as const) {
      for (const id of ids) {
        expect(PALETTES[famille][id as never], `${famille} ${id}`).toHaveLength(5);
      }
    }
  });

  it('empile corps, tenue, visage et cheveux, chacun avec sa palette', () => {
    const calques = calquesDuBebe({ peau: 'mate', cheveux: 'roux', yeux: 'vert' });

    expect(calques.map((c) => c.calque)).toEqual(['corps', 'tenue', 'visage', 'cheveux']);
    expect(calques[0]?.palette).toBe(PALETTES.peau.mate);
    expect(calques[2]?.palette).toBe(PALETTES.yeux.vert);
    expect(calques[3]?.palette).toBe(PALETTES.cheveux.roux);
  });

  it('prend les calques du Stade et de l\'expression quand ils sont produits, ceux du prototype sinon', () => {
    const pose = { stade: '12-18', expression: 'pleure' } as const;
    const apparence = { peau: 'mate', cheveux: 'roux', yeux: 'vert' } as const;

    expect(calquesDuBebe(apparence, 'sauge', pose, new Set()).map((c) => c.fichier)).toEqual([
      'calques/corps.webp',
      'calques/tenue.webp',
      'calques/visage.webp',
      'calques/cheveux.webp',
    ]);
    expect(calquesDuBebe(apparence, 'sauge', pose, new Set(['12-18/pleure']))[2]?.fichier).toBe('calques/12-18/pleure/visage.webp');
  });

  it.each(STADES_ILLUSTRES.flatMap((stade) => EXPRESSIONS.map((expression) => ({ stade, expression }))))(
    'fournit les 4 calques du Stade $stade pour l\'expression $expression',
    ({ stade, expression }) => {
      const calques = calquesDuBebe({ peau: 'mate', cheveux: 'roux', yeux: 'vert' }, 'sauge', { stade, expression });

      for (const { fichier } of calques) {
        expect(fichier).toMatch(new RegExp(`^calques/${stade}/${expression}/`));
        expect(existsSync(join(PUBLIC, fichier)), fichier).toBe(true);
      }
    },
  );
});

describe('Cache de recoloration', () => {
  it('ne recolore chaque calque qu\'une fois par apparence', async () => {
    const appels: string[] = [];
    const recolorer = creerCache(async (cle: string) => {
      appels.push(cle);
      return `image:${cle}`;
    });

    const [a, b] = await Promise.all([recolorer('corps|mate'), recolorer('corps|mate')]);
    await recolorer('corps|claire');
    await recolorer('corps|mate');

    expect(a).toBe('image:corps|mate');
    expect(b).toBe(a);
    expect(appels).toEqual(['corps|mate', 'corps|claire']);
  });

  it('réessaie après un échec : une image manquée hors ligne revient avec le réseau', async () => {
    let enLigne = false;
    const recolorer = creerCache(async (cle: string) => {
      if (!enLigne) throw new Error('réseau');
      return `image:${cle}`;
    });

    await expect(recolorer('corps|mate')).rejects.toThrow('réseau');
    enLigne = true;

    await expect(recolorer('corps|mate')).resolves.toBe('image:corps|mate');
  });
});
