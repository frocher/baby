import type { Bebe, EtatPartie } from '../engine';

/** Les valeurs ICU de tout texte qui parle du Bébé : son prénom et son sexe (accords). */
export function valeursDuBebe(bebe: Pick<Bebe, 'prenom' | 'sexe'>): { prenom: string; sexe: Bebe['sexe'] } {
  return { prenom: bebe.prenom, sexe: bebe.sexe };
}

/** Celles d'une Case d'ouverture : on y nomme aussi l'aîné le plus récent (accueil d'un Bébé suivant). */
export function valeursDeLOuverture(partie: Pick<EtatPartie, 'bebe' | 'famille'>) {
  return { ...valeursDuBebe(partie.bebe), aine: partie.famille.bebes.at(-1)?.bebe.prenom ?? '' };
}
