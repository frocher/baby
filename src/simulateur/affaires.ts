import { stadeDuBebe, type Stade } from '../engine';

/**
 * Les jouets et livres que le Parent simulé a sous la main. Provisoire : environ 6 jouets
 * et 4 livres par Stade (spec, section 7.1), cumulés. Quand la Boutique et les objets
 * existeront (#29, #30), cette liste viendra de l'inventaire de la partie.
 */
export interface Affaires {
  jouets: readonly string[];
  livres: readonly string[];
}

const STADES: readonly Stade[] = ['0-6', '6-12', '12-18', '18-36'];

export function affairesDuStade(ageSemaines: number): Affaires {
  const rang = STADES.indexOf(stadeDuBebe(ageSemaines));
  const stades = STADES.slice(0, rang + 1);
  return {
    jouets: stades.flatMap((stade) => Array.from({ length: 6 }, (_, i) => `jouet-${stade}-${i + 1}`)),
    livres: stades.flatMap((stade) => Array.from({ length: 4 }, (_, i) => `livre-${stade}-${i + 1}`)),
  };
}
