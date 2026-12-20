import { choixDuSoin, type EtatPartie, type JouetOuLivreId } from '../engine';

/** Les jouets et livres que le Parent simulé a sous la main : ceux qu'il possède et n'a pas rangés. */
export interface Affaires {
  jouets: readonly JouetOuLivreId[];
  livres: readonly JouetOuLivreId[];
}

export function affairesDeLaPartie(etat: EtatPartie): Affaires {
  return { jouets: choixDuSoin(etat, 'jouer').objets, livres: choixDuSoin(etat, 'histoire').objets };
}
