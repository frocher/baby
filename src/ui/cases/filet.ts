/**
 * Filet de sécurité (spec §12.3) : si la scène d'une Case manque, le Bébé en calques
 * avec la bonne expression, sur un fond uni de la couleur du Stade. Module pur.
 */
import type { Case, Stade } from '../../engine';

/** Les 6 expressions des calques du Bébé (spec §12.2). */
export type ExpressionDeCalque = 'content' | 'rigole' | 'pleure' | 'dort' | 'boude' | 'surpris';

export function expressionDuFilet(vignette: Pick<Case, 'soin' | 'expression' | 'scene'>): ExpressionDeCalque {
  if (vignette.expression === 'pleurs') return 'pleure';
  if (vignette.expression === 'colere' || vignette.scene?.endsWith('.grognon')) return 'boude';
  if (vignette.soin === 'sieste' || vignette.soin === 'coucher') return 'dort';
  return 'content';
}

const COULEURS_DES_STADES: Record<Stade, string> = {
  '0-6': '#f6d9c8',
  '6-12': '#d9e8c9',
  '12-18': '#cfe0ef',
  '18-36': '#efe0b8',
};

const STADES = Object.keys(COULEURS_DES_STADES) as Stade[];

/** La couleur du Stade porté par la clé de scène, ou à défaut du Stade actuel du Bébé. */
export function couleurDuFilet(scene: string | undefined, stadeDuBebe: Stade): string {
  const stade = STADES.find((s) => scene?.split('.').includes(s)) ?? stadeDuBebe;
  return COULEURS_DES_STADES[stade];
}
