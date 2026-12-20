import type { ChoixDeNaissance, EtatPartie } from './etat';
import { semer } from './hasard';
import { besoinParJournee } from './boutique';
import { DEBUT_JOURNEE, JAUGES_DE_NAISSANCE, JOURNEES_DU_TROUSSEAU } from './regles';

export interface OptionsDeNaissance {
  /** Le Trousseau de naissance n'est offert qu'au premier Bébé du Parent. */
  trousseau?: boolean;
}

export function naitre(choix: ChoixDeNaissance, graine: number, { trousseau = true }: OptionsDeNaissance = {}): EtatPartie {
  // Quelques jours de couches et de lait, de quoi tenir jusqu'à la première visite à la Boutique.
  const deQuoiTenir = (consommable: 'couches' | 'lait') =>
    trousseau ? besoinParJournee(0, consommable) * JOURNEES_DU_TROUSSEAU : 0;
  return {
    version: 1,
    bebe: { prenom: choix.prenom, sexe: choix.sexe, ageSemaines: 0 },
    journee: { minute: DEBUT_JOURNEE, terminee: false, journal: [], jour: null, coucher: null },
    jauges: { ...JAUGES_DE_NAISSANCE },
    hasard: semer(graine),
    deblocages: [],
    lassitude: {},
    epanouissement: { alimentation: 0, hygiene: 0, curiosite: 0, langage: 0, motricite: 0 },
    // L'Allocation de la première Journée est versée à son ouverture.
    sous: 0,
    // Le berceau, la table à langer et la baignoire, en qualité simple.
    objets: trousseau ? ['berceau', 'matelasALanger', 'bassine'] : [],
    stock: { couches: deQuoiTenir('couches'), lait: deQuoiTenir('lait'), legumes: 0, fruits: 0, feculents: 0, laitages: 0, toilette: 0 },
  };
}
