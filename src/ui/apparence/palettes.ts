import { tenuePortee, type Cheveux, type ColorisDeTenue, type EtatPartie, type Peau, type Yeux } from '../../engine';

/** 5 tons d'un calque gris : encre, ombre, base, lumière, blanc. */
export type Palette = readonly [string, string, string, string, string];

const ENCRE = '#1c1410';

/** Palettes des calques, reprises du prototype Nano Banana 3 (#14). Le blanc de la peau peint la couche-culotte (Stade 0-6), les dents et les larmes. */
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
    // Coloris de cheveux, Cadeaux de Rentrée (#34).
    cuivre: [ENCRE, '#7a3510', '#b5561f', '#dd8443', '#f3b47c'],
    venitien: [ENCRE, '#9c5a2a', '#cf8c4e', '#eab57c', '#f8dcb6'],
    platine: [ENCRE, '#9c958a', '#cfc8bb', '#ebe5d9', '#fbf8f1'],
    acajou: [ENCRE, '#3e1510', '#66231a', '#8e3a2b', '#b8624c'],
    'meche-bleue': [ENCRE, '#3a281c', '#5a4131', '#3f78b5', '#86b2df'],
    'meche-rose': [ENCRE, '#3a281c', '#5a4131', '#d76a9a', '#f1b3cf'],
  },
  yeux: {
    marron: [ENCRE, '#3d2413', '#6b4423', '#9a6a3e', '#ffffff'],
    bleu: [ENCRE, '#244d7d', '#3f78b5', '#86b2df', '#ffffff'],
    vert: [ENCRE, '#2f5a2c', '#4f8a4a', '#8fbf86', '#ffffff'],
    gris: [ENCRE, '#4c5660', '#7d8a94', '#b4bec6', '#ffffff'],
  },
};

/**
 * Reflet des peaux dans les scènes des Cases, à la place du blanc des calques (#42). Mesuré sur les
 * scènes du Stade 0-6 : 50 à 70 % de la peau étirée tombe dans le dernier quart de la rampe ; monter
 * jusqu'au blanc y rendait les peaux foncées cendrées et marbrées.
 */
const REFLETS_EN_SCENE: Partial<Record<Peau, string>> = {
  foncee: '#c99470',
  'tres-foncee': '#9c6646',
};

/** La palette de la peau pour recolorer une scène : celle des calques, avec un reflet de peau en haut. */
export function paletteDePeauEnScene(peau: Peau): Palette {
  const [encre, ombre, base, lumiere, blanc] = PALETTES.peau[peau];
  return [encre, ombre, base, lumiere, REFLETS_EN_SCENE[peau] ?? blanc];
}

/** Les Coloris de tenue (#30), choisis à l'achat et modifiables à tout moment. */
export const PALETTES_DE_TENUE: Record<ColorisDeTenue, Palette> = {
  sauge: [ENCRE, '#506e4f', '#8fb08b', '#c6dbc2', '#fbf8f2'],
  ciel: [ENCRE, '#3d5f86', '#7fa6cf', '#bcd5ec', '#f6fafd'],
  coquelicot: [ENCRE, '#8e2a22', '#cf5545', '#ee9a8c', '#fdf1ee'],
  moutarde: [ENCRE, '#8a6514', '#c99a2e', '#e9cc7a', '#fcf6e4'],
  lavande: [ENCRE, '#5b4b82', '#9585c0', '#cbc1e4', '#f8f5fc'],
  sable: [ENCRE, '#7d6447', '#b59a78', '#dccab0', '#fbf7f0'],
  // Coloris de tenue exclusifs, Cadeaux de Rentrée (#34).
  'bleu-canard': [ENCRE, '#0f4f5c', '#2b8091', '#7cbcc8', '#eef8fa'],
  'jaune-poussin': [ENCRE, '#9a7d0e', '#e2c22e', '#f6e27f', '#fffbe6'],
  'rose-bonbon': [ENCRE, '#97405f', '#d97a9c', '#f2b8cc', '#fdf1f5'],
  'vert-pomme': [ENCRE, '#4a7a16', '#82b83a', '#bfe08a', '#f6fbee'],
  prune: [ENCRE, '#4a1f3d', '#7a3b67', '#b47ba3', '#f6eef4'],
  corail: [ENCRE, '#94402c', '#e5735a', '#f6ae9c', '#fef3f0'],
};

/** Tenue mixte de la Naissance, et de tout Bébé sans tenue à sa taille. */
export const PALETTE_TENUE: Palette = PALETTES_DE_TENUE.sauge;

/** Le Coloris de la tenue que porte le Bébé. */
export function colorisPorte(partie: EtatPartie): ColorisDeTenue {
  const tenue = tenuePortee(partie);
  return ((tenue && partie.coloris[tenue]) as ColorisDeTenue | undefined) ?? 'sauge';
}
