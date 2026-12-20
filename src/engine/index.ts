export * from './etat';
export { ageDuBebe, stadeDuBebe } from './age';
export type { AgeAffiche, Stade } from './age';
export { jourDeJeu, ouvrir } from './rythme';
export type { MomentLocal } from './rythme';
export { clesDeTexteDeNaissance, naitre } from './naissance';
export { proposerPrenom, surprendre } from './prenoms';
export { clesDeTexteDeMamie, reglerGuidage, soinConseille, visiter } from './mamie';
export type { ResultatVisite } from './mamie';
export { APPARENCE_PAR_DEFAUT, CHEVEUX, PEAUX, YEUX } from './apparence';
export type { Apparence, Cheveux, Peau, Yeux } from './apparence';
export {
  appliquerSoin,
  clesDeTexteDesCases,
  dureeDuSoin,
  SOINS_DISPONIBLES,
  SoinImpossible,
  soinPossible,
} from './soins';
export type { ResultatSoin, SoinId } from './soins';
