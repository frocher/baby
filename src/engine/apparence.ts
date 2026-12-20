/**
 * L'apparence du Bébé, choisie à la Naissance puis figée. Le moteur ne connaît que des
 * identifiants : les couleurs (palettes de 5 tons) appartiennent au rendu.
 * Le sexe n'y figure pas : il ne change ni les règles ni les images.
 */
export const PEAUX = ['claire', 'mate', 'foncee', 'tres-foncee'] as const;
export const CHEVEUX = ['blond', 'chatain', 'brun', 'roux', 'noir'] as const;
export const YEUX = ['marron', 'bleu', 'vert', 'gris'] as const;

export type Peau = (typeof PEAUX)[number];
export type Cheveux = (typeof CHEVEUX)[number];
export type Yeux = (typeof YEUX)[number];

export interface Apparence {
  peau: Peau;
  cheveux: Cheveux;
  yeux: Yeux;
}

export const APPARENCE_PAR_DEFAUT: Apparence = { peau: 'claire', cheveux: 'chatain', yeux: 'marron' };
