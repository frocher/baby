/**
 * Choix de la scène d'une Case (spec §12.3). Le moteur ne nomme qu'une clé de scène ;
 * le manifeste de l'interface la relie à ses fichiers. La clé est figée dans la Case
 * à sa création : l'Album la montrera telle qu'elle était ce jour-là.
 */
import { stadeDe, type Stade } from './age';
import { bienEtre } from './epanouissement';
import type { EtatPartie, Evenement, Jauges } from './etat';
import { SEUIL_GROGNON } from './regles';
import { SAISONS, saisonDuBebe, type Saison } from './saisons';
import { soinDehors, type SoinId } from './soins';

/** Les Soins qui ont une variante « grognon », montrée quand le Bien-être est bas. */
export const SOINS_GROGNONS: readonly SoinId[] = ['nourrir', 'changer', 'calin', 'coucher'];

/** Ce qui distingue les scènes d'un même Soin à un même Stade : la saison dehors, ou l'humeur. */
export type VarianteDeScene = { saison: Saison } | { grognon: boolean };

/** La clé d'une scène de Soin : `<soin>.<stade>`, `<soin>.<stade>.grognon`, ou `balade.<saison>.<stade>`. */
export function cleDeSceneDuSoin(soin: SoinId, stade: Stade, variante: VarianteDeScene): string {
  if ('saison' in variante) return `${soin}.${variante.saison}.${stade}`;
  return variante.grognon ? `${soin}.${stade}.grognon` : `${soin}.${stade}`;
}

/** Les variantes de scène d'un Soin : une par saison s'il se donne dehors, « grognon » pour certains. */
export function variantesDeScene(soin: SoinId): VarianteDeScene[] {
  if (soinDehors(soin)) return SAISONS.map((saison) => ({ saison }));
  return SOINS_GROGNONS.includes(soin) ? [{ grognon: false }, { grognon: true }] : [{ grognon: false }];
}

/**
 * La scène d'une Case de Soin, d'après l'état au moment du Soin et les Jauges qui en résultent.
 * `grognon` force la variante grognon (Coucher forcé).
 */
export function sceneDuSoin(etat: EtatPartie, soin: SoinId, jauges: Jauges, grognon = false): string {
  const stade = stadeDe(etat);
  if (soinDehors(soin)) return cleDeSceneDuSoin(soin, stade, { saison: saisonDuBebe(etat) });
  return cleDeSceneDuSoin(soin, stade, { grognon: SOINS_GROGNONS.includes(soin) && (grognon || bienEtre(jauges) < SEUIL_GROGNON) });
}

/** La scène d'une Case d'Événement, en portrait 3:4 (Case haute). */
export function sceneDEvenement(evenement: Evenement, stade: Stade): string {
  return `evenement.${evenement}.${stade}`;
}

/** Les Cases hors Soin illustrées en 16:9. */
export type CaseSpecialeIllustree =
  | { type: 'naissance' }
  | { type: 'trousseau' }
  | { type: 'rentree' }
  | { type: 'accueil' }
  | { type: 'grandJour' }
  | { type: 'finDuPremierCoucher' }
  | { type: 'premiereFois'; id: string }
  | { type: 'colisDeMamie'; id: string }
  | { type: 'anniversaire'; ans: number };

export function sceneSpeciale(speciale: CaseSpecialeIllustree): string {
  switch (speciale.type) {
    case 'premiereFois':
    case 'colisDeMamie':
      return `${speciale.type}.${speciale.id}`;
    case 'anniversaire':
      return `anniversaire.${speciale.ans}`;
    default:
      return speciale.type;
  }
}
