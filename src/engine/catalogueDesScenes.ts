/**
 * Toutes les scènes que le moteur peut choisir (spec §13, ≈ 150) : chacune a sa courte
 * description `scene.<clé>` pour les lecteurs d'écran, même avant que l'image soit produite.
 * La Rentrée (#34) ajoutera `sceneSpeciale({ type: 'rentree' })` à `SPECIALES` avec sa description.
 */
import { PREMIERES_FOIS, moisMinimum } from './premieresFois';
import { IDS_DES_IMPREVUS, IMPREVUS } from './imprevus';
import { IDS_DES_PETITS_BONHEURS, PETITS_BONHEURS } from './petitsBonheurs';
import { SAISONS, SOINS_GROGNONS, sceneDEvenement, sceneSpeciale } from './scenes';
import { SOINS_DISPONIBLES, stadesDuSoin } from './soins';
import { STADES } from './textes';
import { ANNIVERSAIRES } from './regles';
import type { Stade } from './age';

/** Le mois où chaque Stade se termine. */
const FIN_DU_STADE: Record<Stade, number> = { '0-6': 6, '6-12': 12, '12-18': 18, '18-36': 36 };

/** Les Stades où un Imprévu peut vraiment arriver : ceux de sa table, après la Première fois qu'il attend. */
function stadesDeLImprevu(id: (typeof IDS_DES_IMPREVUS)[number]): readonly Stade[] {
  const { stades, depuis } = IMPREVUS[id].condition;
  return depuis === undefined ? stades : stades.filter((stade) => FIN_DU_STADE[stade] > moisMinimum(depuis));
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
    ...PREMIERES_FOIS.map((id) => sceneSpeciale({ type: 'premiereFois', id })),
    ...STADES.map((id) => sceneSpeciale({ type: 'colisDeMamie', id })),
    ...ANNIVERSAIRES.map((mois) => sceneSpeciale({ type: 'anniversaire', ans: mois / 12 })),
  ];
  return [...desSoins, ...desEvenements, ...SPECIALES];
}
