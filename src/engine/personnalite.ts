/**
 * La Personnalité (spec, section 2) : un trait caché, tiré à la Naissance, qui favorise un
 * Domaine et en freine un autre. Le Parent la devine aux Petits bonheurs et aux bulles des
 * Cases de Soin ; elle n'est révélée qu'à la Rentrée (#34) — l'interface ne l'affiche jamais avant.
 */
import { DOMAINES } from './epanouissement';
import type { Domaine, Epanouissement } from './etat';
import { tirerEntier, type Hasard } from './hasard';
import { EFFET_DE_LA_PERSONNALITE } from './regles';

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
