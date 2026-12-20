import type { EtatPartie, Sexe } from './etat';
import { semer } from './hasard';
import { DEBUT_JOURNEE, JAUGES_DE_NAISSANCE } from './regles';

export function naitre(choix: { prenom: string; sexe: Sexe }, graine: number): EtatPartie {
  return {
    version: 1,
    bebe: { prenom: choix.prenom, sexe: choix.sexe, ageSemaines: 0 },
    journee: { minute: DEBUT_JOURNEE, terminee: false, planche: [] },
    jauges: { ...JAUGES_DE_NAISSANCE },
    hasard: semer(graine),
  };
}
