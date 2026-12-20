import { creerLecteurSon } from './lecteur';
import { creerSortieWebAudio } from './sortieWebAudio';

export { brancherSon } from './branchement';
export { CREDITS_SONORES } from './bruitages';
export type { SonId } from './declencheurs';

/** Lecteur unique de l'application ; la préférence « son coupé » vit dans les Réglages (`sonCoupe`). */
export const lecteurSon = creerLecteurSon({ sortie: creerSortieWebAudio() });
