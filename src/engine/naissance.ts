import type { ChoixDeNaissance, EtatPartie } from './etat';
import { semer } from './hasard';
import { DEBUT_JOURNEE, JAUGES_DE_NAISSANCE } from './regles';

export function naitre(choix: ChoixDeNaissance, graine: number): EtatPartie {
  return {
    version: 1,
    bebe: { prenom: choix.prenom, sexe: choix.sexe, ageSemaines: 0 },
    journee: { minute: DEBUT_JOURNEE, terminee: false, journal: [], jour: null, coucher: null },
    jauges: { ...JAUGES_DE_NAISSANCE },
    hasard: semer(graine),
    deblocages: [],
    lassitude: {},
    sous: 0,
    premieresFois: [],
    doudouPrefere: null,
    epanouissement: { alimentation: 0, hygiene: 0, curiosite: 0, langage: 0, motricite: 0 },
  };
}
