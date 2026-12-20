import { CHEVEUX, PEAUX, YEUX, type Apparence, type Cheveux } from './apparence';
import type { ChoixDeNaissance, Sexe } from './etat';
import { semer, tirerEntier, type Hasard } from './hasard';

/** Prénoms courts et mixtes proposés par le dé ; le sexe ne s'en déduit pas. */
const PRENOMS = [
  'Lou', 'Noé', 'Jade', 'Léo', 'Alix', 'Sacha', 'Camille', 'Eden', 'Charlie', 'Nina',
  'Timothée', 'Rose', 'Elio', 'Maël', 'Inès', 'Lucas', 'Romy', 'Gabin', 'Margaux', 'Nour',
  'Adam', 'Iris', 'Malo', 'Louise', 'Robin', 'Anna', 'Hugo', 'Zoé', 'Côme', 'Mila',
] as const;

function tirer<T>(hasard: Hasard, choix: readonly T[]): [T, Hasard] {
  const [i, suivant] = tirerEntier(hasard, choix.length);
  return [choix[i] as T, suivant];
}

/** Le dé du champ prénom : un prénom tiré au hasard, jamais celui déjà écrit. */
export function proposerPrenom(graine: number, actuel?: string): string {
  const possibles = PRENOMS.filter((prenom) => prenom !== actuel);
  return tirer(semer(graine), possibles)[0];
}

/** « Surprends-moi » : prénom, sexe et apparence tirés au hasard, parmi les cheveux proposés à cette Naissance. */
export function surprendre(graine: number, cheveux: readonly Cheveux[] = CHEVEUX): Required<ChoixDeNaissance> {
  let hasard = semer(graine);
  const tirage = <T>(choix: readonly T[]): T => {
    const [valeur, suivant] = tirer(hasard, choix);
    hasard = suivant;
    return valeur;
  };
  const prenom = tirage(PRENOMS);
  const sexe = tirage<Sexe>(['fille', 'garcon']);
  const apparence: Apparence = { peau: tirage(PEAUX), cheveux: tirage(cheveux), yeux: tirage(YEUX) };
  return { prenom, sexe, apparence };
}
