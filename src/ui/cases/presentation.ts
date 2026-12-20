/** Mise en page d'une Case de Soin dans la Planche (spec §12.3-12.4). Module pur. */
import type { Case, SoinId } from '../../engine';

/** Une Case sur quatre s'élargit (la scène carrée est recadrée). */
const RYTHME_DES_CASES_LARGES = 4;

/** Les Soins qui font du bruit : leur onomatopée s'écrit dans la Case. */
const ONOMATOPEES: readonly SoinId[] = ['nourrir', 'calin', 'jouer', 'bain', 'sieste', 'coucher'];

export interface PresentationDeCase {
  large: boolean;
  derniere: boolean;
  /** Les cris s'affichent dans des bulles hérissées. */
  bulle: 'parole' | 'cri';
  /** Clé de catalogue de l'onomatopée, s'il y en a une. */
  onomatopee?: string;
}

export function presentationDeLaCase(
  vignette: Pick<Case, 'soin' | 'expression'>,
  rang: number,
  nombreDeCases: number,
): PresentationDeCase {
  return {
    large: (rang + 1) % RYTHME_DES_CASES_LARGES === 0,
    derniere: rang === nombreDeCases - 1,
    bulle: vignette.expression === 'content' ? 'parole' : 'cri',
    ...(vignette.soin && ONOMATOPEES.includes(vignette.soin) && { onomatopee: `onomatopee.${vignette.soin}` }),
  };
}
