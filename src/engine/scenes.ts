/**
 * Choix de la scène d'une Case (spec §12.3). Le moteur ne nomme qu'une clé de scène ;
 * le manifeste de l'interface la relie à ses fichiers. La clé est figée dans la Case
 * à sa création : l'Album la montrera telle qu'elle était ce jour-là.
 */
import { stadeDuBebe, type Stade } from './age';
import { bienEtre } from './epanouissement';
import type { EtatPartie, Jauges } from './etat';
import { JOURNEES_PAR_SAISON, SEMAINES_PAR_JOURNEE, SEUIL_GROGNON } from './regles';
import type { SoinId } from './soins';

export const SAISONS = ['printemps', 'ete', 'automne', 'hiver'] as const;
export type Saison = (typeof SAISONS)[number];

/** Les Soins qui ont une variante « grognon », montrée quand le Bien-être est bas. */
export const SOINS_GROGNONS: readonly SoinId[] = ['nourrir', 'changer', 'calin', 'coucher'];

/** Mois (1 à 12) → saison, dans l'hémisphère nord. */
function saisonDuMois(mois: number): Saison {
  if (mois >= 3 && mois <= 5) return 'printemps';
  if (mois >= 6 && mois <= 8) return 'ete';
  if (mois >= 9 && mois <= 11) return 'automne';
  return 'hiver';
}

/**
 * Les saisons du Bébé : celle de sa Naissance, puis une nouvelle toutes les
 * JOURNEES_PAR_SAISON Journées de jeu. Sans date de Naissance, on part du printemps.
 */
export function saisonDuBebe(etat: EtatPartie): Saison {
  const date = etat.naissance.date;
  const depart = date === undefined ? 0 : SAISONS.indexOf(saisonDuMois(Number(date.slice(5, 7))));
  const journees = Math.floor(etat.bebe.ageSemaines / SEMAINES_PAR_JOURNEE);
  return SAISONS[(depart + Math.floor(journees / JOURNEES_PAR_SAISON)) % SAISONS.length]!;
}

/**
 * La scène d'une Case de Soin, d'après l'état au moment du Soin et les Jauges qui en résultent.
 * `grognon` force la variante grognon (Coucher forcé).
 */
export function sceneDuSoin(etat: EtatPartie, soin: SoinId, jauges: Jauges, grognon = false): string {
  const stade = stadeDuBebe(etat.bebe.ageSemaines);
  if (soin === 'balade') return `balade.${saisonDuBebe(etat)}.${stade}`;
  const variante = SOINS_GROGNONS.includes(soin) && (grognon || bienEtre(jauges) < SEUIL_GROGNON);
  return variante ? `${soin}.${stade}.grognon` : `${soin}.${stade}`;
}

/** La scène d'une Case d'Événement, en portrait 3:4 (Case haute). */
export function sceneDEvenement(evenement: string, stade: Stade): string {
  return `evenement.${evenement}.${stade}`;
}

/** Les Cases hors Soin illustrées en 16:9. */
export type CaseSpecialeIllustree =
  | { type: 'naissance' }
  | { type: 'trousseau' }
  | { type: 'rentree' }
  | { type: 'accueil' }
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
