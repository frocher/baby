export * from './etat';
export { naitre } from './naissance';
export {
  appliquerSoin,
  choixDuSoin,
  clesDeTexteDesCases,
  dureeDuSoin,
  SOINS_DISPONIBLES,
  SoinImpossible,
  soinDebloque,
  soinPossible,
  soinSansOption,
} from './soins';
export type { ChoixDuSoin, Deblocage, OptionsDeSoin, ResultatSoin, SoinId } from './soins';
