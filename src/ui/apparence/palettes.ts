import type { Cheveux, Peau, Yeux } from '../../engine';

/** 5 tons d'un calque gris : encre, ombre, base, lumière, blanc. */
export type Palette = readonly [string, string, string, string, string];

const ENCRE = '#1c1410';

/** Palettes reprises du prototype Nano Banana 3 (#14), à recaler avec la production. */
export const PALETTES: {
  peau: Record<Peau, Palette>;
  cheveux: Record<Cheveux, Palette>;
  yeux: Record<Yeux, Palette>;
} = {
  peau: {
    claire: [ENCRE, '#d89a7c', '#f4cdb2', '#fde6d4', '#fff6ee'],
    mate: [ENCRE, '#ad7350', '#d59f79', '#ebc29f', '#fbe6d2'],
    foncee: [ENCRE, '#663b26', '#8d5638', '#b07552', '#f3ece4'],
    'tres-foncee': [ENCRE, '#3f2417', '#5d3520', '#7d4c31', '#f3ece4'],
  },
  cheveux: {
    blond: [ENCRE, '#b48535', '#dcb766', '#f1d796', '#fbefcf'],
    chatain: [ENCRE, '#5a381f', '#86572f', '#ab7a4b', '#d2a77a'],
    brun: [ENCRE, '#22160f', '#3a281c', '#5a4131', '#80654f'],
    roux: [ENCRE, '#933a17', '#cb6530', '#e8905a', '#f6c09a'],
    noir: [ENCRE, '#0c0c0c', '#222222', '#3c3c3c', '#666666'],
  },
  yeux: {
    marron: [ENCRE, '#3d2413', '#6b4423', '#9a6a3e', '#ffffff'],
    bleu: [ENCRE, '#244d7d', '#3f78b5', '#86b2df', '#ffffff'],
    vert: [ENCRE, '#2f5a2c', '#4f8a4a', '#8fbf86', '#ffffff'],
    gris: [ENCRE, '#4c5660', '#7d8a94', '#b4bec6', '#ffffff'],
  },
};

/** Tenue mixte de la Naissance ; les Coloris de tenue viendront avec la Boutique. */
export const PALETTE_TENUE: Palette = [ENCRE, '#506e4f', '#8fb08b', '#c6dbc2', '#fbf8f2'];
