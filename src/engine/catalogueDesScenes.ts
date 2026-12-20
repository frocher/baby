/**
 * Toutes les scènes que le moteur peut choisir (spec §13, ≈ 150) : chacune a sa courte
 * description `scene.<clé>` pour les lecteurs d'écran, même avant que l'image soit produite.
 */
import { PREMIERES_FOIS, moisMinimum } from './premieresFois';
import { IDS_DES_IMPREVUS, IMPREVUS } from './imprevus';
import { IDS_DES_PETITS_BONHEURS, PETITS_BONHEURS } from './petitsBonheurs';
import { SAISONS, SOINS_GROGNONS, sceneDEvenement, sceneSpeciale } from './scenes';
import { SOINS_DISPONIBLES, stadesDuSoin } from './soins';
import { ANNIVERSAIRES } from './regles';
import { MOIS_DE_FIN_DU_STADE, STADES, type Stade } from './age';

/** Les Stades où un Imprévu peut vraiment arriver : ceux de sa table, après la Première fois qu'il attend. */
function stadesDeLImprevu(id: (typeof IDS_DES_IMPREVUS)[number]): readonly Stade[] {
  const { stades, depuis } = IMPREVUS[id].condition;
  return depuis === undefined ? stades : stades.filter((stade) => MOIS_DE_FIN_DU_STADE[stade] > moisMinimum(depuis));
}

export function clesDesScenes(): string[] {
  const desSoins = SOINS_DISPONIBLES.flatMap((soin) =>
    stadesDuSoin(soin).flatMap((stade) => {
      if (soin === 'balade') return SAISONS.map((saison) => `balade.${saison}.${stade}`);
      return SOINS_GROGNONS.includes(soin) ? [`${soin}.${stade}`, `${soin}.${stade}.grognon`] : [`${soin}.${stade}`];
    }),
  );
  const desEvenements = [
    ...IDS_DES_IMPREVUS.flatMap((id) => stadesDeLImprevu(id).map((stade) => sceneDEvenement(id, stade))),
    ...STADES.map((stade) => sceneDEvenement('reveilNocturne', stade)),
    ...IDS_DES_PETITS_BONHEURS.flatMap((id) => PETITS_BONHEURS[id].stades.map((stade) => sceneDEvenement(id, stade))),
  ];
  const SPECIALES = [
    sceneSpeciale({ type: 'naissance' }),
    sceneSpeciale({ type: 'trousseau' }),
    sceneSpeciale({ type: 'rentree' }),
    sceneSpeciale({ type: 'accueil' }),
    ...PREMIERES_FOIS.map((id) => sceneSpeciale({ type: 'premiereFois', id })),
    ...STADES.map((id) => sceneSpeciale({ type: 'colisDeMamie', id })),
    ...ANNIVERSAIRES.map((mois) => sceneSpeciale({ type: 'anniversaire', ans: mois / 12 })),
  ];
  return [...desSoins, ...desEvenements, ...SPECIALES];
}
