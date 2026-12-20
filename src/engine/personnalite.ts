/**
 * La Personnalité (spec, section 2) : un trait caché, tiré à la Naissance, qui favorise un
 * Domaine et en freine un autre. Le Parent la devine aux Petits bonheurs et aux bulles des
 * Cases de Soin ; elle n'est révélée qu'à la Rentrée (#34) — l'interface ne l'affiche jamais avant.
 */
import { DOMAINES } from './epanouissement';
import type { Domaine, Epanouissement } from './etat';
import { tirerEntier, type Hasard } from './hasard';
import type { Stade } from './age';
import { CHANCE_D_UN_INDICE_PAR_STADE, EFFET_DE_LA_PERSONNALITE } from './regles';

export interface Personnalite {
  /** Le Domaine où le Bébé progresse plus vite, que trahissent les Petits bonheurs. */
  favorise: Domaine;
  /** Le Domaine où il progresse moins vite, que trahissent les bulles boudeuses. */
  freine: Domaine;
}

/** Tire une Personnalité : deux Domaines distincts. */
export function tirerLaPersonnalite(hasard: Hasard): [Personnalite, Hasard] {
  const [i, apresFavori] = tirerEntier(hasard, DOMAINES.length);
  const favorise = DOMAINES[i]!;
  const autres = DOMAINES.filter((domaine) => domaine !== favorise);
  const [j, apresFreine] = tirerEntier(apresFavori, autres.length);
  return [{ favorise, freine: autres[j]! }, apresFreine];
}

/** Les gains d'un Soin, accentués dans le Domaine favorisé et réduits dans le Domaine freiné. */
export function gainsSelonLaPersonnalite(gains: Partial<Epanouissement>, { favorise, freine }: Personnalite): Partial<Epanouissement> {
  const suivants = { ...gains };
  if (suivants[favorise] !== undefined) suivants[favorise] *= EFFET_DE_LA_PERSONNALITE.favorise;
  if (suivants[freine] !== undefined) suivants[freine] *= EFFET_DE_LA_PERSONNALITE.freine;
  return suivants;
}

/** Le ton d'une bulle qui trahit la Personnalité. */
export type TonDeLIndice = 'enthousiaste' | 'boudeuse';

export interface IndiceDePersonnalite {
  ton: TonDeLIndice;
  domaine: Domaine;
}

/**
 * Après un Soin lié au Domaine favorisé ou freiné, la bulle trahit parfois la Personnalité :
 * enthousiaste pour le favorisé, boudeuse pour le freiné, de plus en plus souvent avec l'âge.
 * Un seul tirage : son début donne l'enthousiasme, sa fin la bouderie, si bien qu'un Soin lié
 * aux deux Domaines (Jouer, Balade, Bain, Histoire) peut trahir l'un ou l'autre. Rien n'est tiré
 * pour un Soin sans lien avec la Personnalité.
 */
export function tirerUnIndice(
  hasard: Hasard,
  { favorise, freine }: Personnalite,
  domainesDuSoin: readonly Domaine[],
  stade: Stade,
): [IndiceDePersonnalite | undefined, Hasard] {
  const enthousiaste = domainesDuSoin.includes(favorise);
  const boudeuse = domainesDuSoin.includes(freine);
  if (!enthousiaste && !boudeuse) return [undefined, hasard];
  const [tirage, apres] = tirerEntier(hasard, 1000);
  const seuil = CHANCE_D_UN_INDICE_PAR_STADE[stade] * 1000;
  if (enthousiaste && tirage < seuil) return [{ ton: 'enthousiaste', domaine: favorise }, apres];
  if (boudeuse && tirage >= 1000 - seuil) return [{ ton: 'boudeuse', domaine: freine }, apres];
  return [undefined, apres];
}
