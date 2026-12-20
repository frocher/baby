import type { Domaine, Epanouissement, Expression, Jauges } from './etat';
import { BAISSE_PAR_MINUTE, BAISSE_PENDANT_LE_SOMMEIL, FIN_JOURNEE, FREIN_JAUGE_VIDE, MULTIPLICATEUR_DE_BIEN_ETRE, SEUIL_DE_RALENTISSEMENT, SEUIL_DU_FREIN } from './regles';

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
  const plusBasse = Math.min(...Object.values(jauges));
  if (plusBasse <= 0) return facteur * FREIN_JAUGE_VIDE;
  if (plusBasse < SEUIL_DU_FREIN) return facteur * (FREIN_JAUGE_VIDE + ((1 - FREIN_JAUGE_VIDE) * plusBasse) / SEUIL_DU_FREIN);
  return facteur;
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

/**
 * Un Coucher donné avant 20 h ne raccourcit pas la Journée du Bébé, qui dure 720 minutes : il dort
 * jusqu'au soir. Pendant ces heures sans Soin, satiété, propreté et amusement baissent, moins vite
 * qu'éveillé ; l'énergie non (elle est rendue au réveil). Une Journée laissée en plan, elle, ne
 * passe pas : le Bébé attend pendant l'absence du Parent.
 */
export function passerLesHeuresRestantes(jauges: Jauges, minute: number): Jauges {
  const restantes = Math.max(0, FIN_JOURNEE - minute) * BAISSE_PENDANT_LE_SOMMEIL;
  const baisser = (nom: 'satiete' | 'proprete' | 'amusement') => Math.max(0, jauges[nom] - BAISSE_PAR_MINUTE[nom] * restantes);
  return { ...jauges, satiete: baisser('satiete'), proprete: baisser('proprete'), amusement: baisser('amusement') };
}
