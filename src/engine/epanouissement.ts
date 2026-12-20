import type { Domaine, Epanouissement, Expression, Jauges } from './etat';
import { FREIN_JAUGE_VIDE, MULTIPLICATEUR_DE_BIEN_ETRE, SEUIL_DE_RALENTISSEMENT } from './regles';

export const DOMAINES: readonly Domaine[] = ['alimentation', 'hygiene', 'curiosite', 'langage', 'motricite'];

/** Bien-être : la moyenne simple des 4 Jauges, en pourcentage. */
export function bienEtre(jauges: Jauges): number {
  return (jauges.energie + jauges.satiete + jauges.proprete + jauges.amusement) / 4;
}

export function epanouissementTotal(epanouissement: Epanouissement): number {
  return DOMAINES.reduce((total, domaine) => total + epanouissement[domaine], 0);
}

/** Une Jauge à 0 % se voit sur le visage du Bébé ; c'est la seule sanction, avec le frein à l'Épanouissement. */
export function expressionDuBebe(jauges: Jauges): Expression {
  if (jauges.satiete <= 0 || jauges.energie <= 0) return 'pleurs';
  if (jauges.proprete <= 0 || jauges.amusement <= 0) return 'colere';
  return 'content';
}

/** Facteur appliqué à l'Épanouissement gagné, selon les Jauges du Bébé. */
export function facteurDeBienEtre(jauges: Jauges): number {
  const { min, max } = MULTIPLICATEUR_DE_BIEN_ETRE;
  const facteur = min + ((max - min) * bienEtre(jauges)) / 100;
  const uneJaugeVide = Object.values(jauges).some((valeur) => valeur <= 0);
  return uneJaugeVide ? facteur * FREIN_JAUGE_VIDE : facteur;
}

/**
 * Ajoute à l'Épanouissement les gains d'un Soin, chacun multiplié par `facteur`
 * puis ralenti si son Domaine est déjà très développé.
 */
export function faireEpanouir(
  epanouissement: Epanouissement,
  gains: Partial<Epanouissement>,
  facteur: number,
): Epanouissement {
  const suivant = { ...epanouissement };
  for (const domaine of DOMAINES) {
    const gain = gains[domaine];
    if (gain === undefined) continue;
    suivant[domaine] += (gain * facteur) / (1 + epanouissement[domaine] / SEUIL_DE_RALENTISSEMENT);
  }
  return suivant;
}
