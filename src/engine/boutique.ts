import { stadeDuBebe, type Stade } from './age';
import type { Consommable, EtatPartie } from './etat';
import {
  BAINS_PAR_JOURNEE,
  COUCHES_PAR_JOURNEE,
  HAUSSE_DES_PRIX_PAR_STADE,
  JOURNEES_DU_PLEIN,
  LOTS,
  PORTIONS_PAR_AGE,
  SEUIL_DU_RAPPEL,
} from './regles';

/** Ce qui se vend à la Boutique : un lot de consommable. */
export type Article = Consommable;

const STADES: readonly Stade[] = ['0-6', '6-12', '12-18', '18-36'];

export const CONSOMMABLES: readonly Consommable[] = [
  'couches',
  'lait',
  'legumes',
  'fruits',
  'feculents',
  'laitages',
  'toilette',
];

/** Ce que le Bébé utilise de ce consommable en une Journée, à son âge (0 : inutile à ce Stade). */
export function besoinParJournee(ageSemaines: number, consommable: Consommable): number {
  if (consommable === 'couches') return COUCHES_PAR_JOURNEE[stadeDuBebe(ageSemaines)];
  if (consommable === 'toilette') return BAINS_PAR_JOURNEE;
  const tranche = PORTIONS_PAR_AGE.filter(({ desSemaines }) => ageSemaines >= desSemaines).at(-1);
  return tranche?.portions[consommable] ?? 0;
}

/** Nombre de Journées que le stock permet de tenir ; `undefined` si le consommable est inutile au Stade. */
export function journeesRestantes(etat: EtatPartie, consommable: Consommable): number | undefined {
  const besoin = besoinParJournee(etat.bebe.ageSemaines, consommable);
  return besoin > 0 ? Math.floor(etat.stock[consommable] / besoin) : undefined;
}

/** Le prix d'un article au Stade du Bébé : +25 % par Stade. */
export function prix(etat: EtatPartie, article: Article): number {
  const rang = STADES.indexOf(stadeDuBebe(etat.bebe.ageSemaines));
  return Math.round(LOTS[article].prix * Math.pow(1 + HAUSSE_DES_PRIX_PAR_STADE, rang));
}

/** L'article est en vente à ce Stade (les aliments dès 6 mois). */
export function enVente(etat: EtatPartie, article: Article): boolean {
  return besoinParJournee(etat.bebe.ageSemaines, article) > 0;
}

export function achatPossible(etat: EtatPartie, article: Article): boolean {
  return enVente(etat, article) && etat.sous >= prix(etat, article);
}

export class AchatImpossible extends Error {
  constructor(article: Article) {
    super(article);
    this.name = 'AchatImpossible';
  }
}

/** Achète un article : livré tout de suite, sans consommer de temps de la Journée. */
export function acheter(etat: EtatPartie, article: Article): EtatPartie {
  if (!achatPossible(etat, article)) throw new AchatImpossible(article);
  return {
    ...etat,
    sous: etat.sous - prix(etat, article),
    stock: { ...etat.stock, [article]: etat.stock[article] + LOTS[article].unites },
  };
}

/** Les consommables utiles au Stade dont il reste moins de 2 Journées : Mamie le rappelle dans une bulle. */
export function consommablesARacheter(etat: EtatPartie): Consommable[] {
  return CONSOMMABLES.filter((c) => {
    const restantes = journeesRestantes(etat, c);
    return restantes !== undefined && restantes < SEUIL_DU_RAPPEL;
  });
}

/**
 * « Refaire le plein » : de quoi tenir environ 5 Journées de chaque consommable utile au Stade.
 * Si les Sous manquent, un lot de chaque à tour de rôle, tant que c'est possible.
 */
export function refaireLePlein(etat: EtatPartie): EtatPartie {
  const manque = (courant: EtatPartie, c: Consommable) =>
    courant.stock[c] < besoinParJournee(courant.bebe.ageSemaines, c) * JOURNEES_DU_PLEIN;
  let courant = etat;
  for (;;) {
    const avant = courant;
    for (const c of CONSOMMABLES) {
      if (enVente(courant, c) && manque(courant, c) && achatPossible(courant, c)) courant = acheter(courant, c);
    }
    if (courant === avant) return courant;
  }
}
