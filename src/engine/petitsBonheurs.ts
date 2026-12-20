/**
 * Les Petits bonheurs (spec, sections 4.1 et 4.3) : des Événements offerts, sans Soin, sans coût
 * en temps et sans Épanouissement. Celui du Domaine favorisé par la Personnalité sort plus
 * souvent, de plus en plus nettement avec l'âge : c'est par eux que le Parent la devine.
 *
 * Le catalogue est une table de données : les 5 Petits bonheurs de base, puis les 10 exclusifs
 * que la Rentrée offre en Cadeau (#34) et que `petitsBonheursDebloques` rend possibles.
 */
import { STADES, stadeDe, type Stade } from './age';
import { expressionDuBebe } from './epanouissement';
import type { Case, Domaine, EtatPartie } from './etat';
import { tirerEntier, tirerUneChance } from './hasard';
import { CHANCE_D_UN_PETIT_BONHEUR_PAR_MINUTE, FIN_JOURNEE, POIDS_DU_PETIT_BONHEUR_FAVORISE } from './regles';
import { saisonDuBebe, type Saison } from './saisons';
import { tirerCaseDEvenement } from './soins';

export type PetitBonheurDeBase = 'goutteTout' | 'eclabousse' | 'observeUnOiseau' | 'chanteToutSeul' | 'danse';

/** Les Petits bonheurs exclusifs, Cadeaux de Rentrée (spec, section 8). */
export type PetitBonheurExclusif =
  | 'premierFlocon'
  | 'visiteDeMamie'
  | 'chatDuVoisin'
  | 'bullesDeSavon'
  | 'cabaneEnCouverture'
  | 'flaqueDEau'
  | 'concertDeCasseroles'
  | 'photoDeFamille'
  | 'piqueNique'
  | 'chasseAuxCoccinelles';

export type PetitBonheurId = PetitBonheurDeBase | PetitBonheurExclusif;

export interface DefinitionPetitBonheur {
  /** Le Domaine qu'il trahit : celui du Domaine favorisé sort plus souvent. Les exclusifs n'en ont pas. */
  domaine?: Domaine;
  stades: readonly Stade[];
  /** Seulement en ces saisons (celles du Bébé). */
  saisons?: readonly Saison[];
  /** Offert à chaque Bébé ; les autres attendent d'être débloqués. */
  deBase?: true;
}

export const PETITS_BONHEURS: Readonly<Record<PetitBonheurId, DefinitionPetitBonheur>> = {
  goutteTout: { domaine: 'alimentation', stades: STADES, deBase: true },
  eclabousse: { domaine: 'hygiene', stades: STADES, deBase: true },
  observeUnOiseau: { domaine: 'curiosite', stades: STADES, deBase: true },
  chanteToutSeul: { domaine: 'langage', stades: STADES, deBase: true },
  danse: { domaine: 'motricite', stades: STADES, deBase: true },
  premierFlocon: { stades: ['6-12', '12-18'], saisons: ['hiver'] },
  visiteDeMamie: { stades: ['0-6', '18-36'] },
  chatDuVoisin: { stades: ['12-18', '18-36'] },
  bullesDeSavon: { stades: ['6-12'] },
  cabaneEnCouverture: { stades: ['18-36'] },
  flaqueDEau: { stades: ['12-18'], saisons: ['automne'] },
  concertDeCasseroles: { stades: ['6-12'] },
  photoDeFamille: { stades: ['0-6'] },
  piqueNique: { stades: ['18-36'], saisons: ['ete'] },
  chasseAuxCoccinelles: { stades: ['12-18'], saisons: ['printemps'] },
};

export const IDS_DES_PETITS_BONHEURS = Object.keys(PETITS_BONHEURS) as readonly PetitBonheurId[];

/** La Case raconte-t-elle un Petit bonheur ? */
export function estUnPetitBonheur(vignette: Pick<Case, 'evenement'>): boolean {
  return vignette.evenement !== undefined && vignette.evenement in PETITS_BONHEURS;
}

/** Les Petits bonheurs qui peuvent arriver maintenant : ceux de base et ceux débloqués, à leur Stade et leur saison. */
function petitsBonheursPossibles(etat: EtatPartie): PetitBonheurId[] {
  const stade = stadeDe(etat);
  const saison = saisonDuBebe(etat);
  return IDS_DES_PETITS_BONHEURS.filter((id) => {
    const { stades, saisons, deBase } = PETITS_BONHEURS[id];
    if (!deBase && !etat.petitsBonheursDebloques.includes(id)) return false;
    return stades.includes(stade) && (saisons === undefined || saisons.includes(saison));
  });
}

/** Le poids de chaque Petit bonheur au tirage : celui du Domaine favorisé pèse plus, et davantage avec l'âge. */
function poids(etat: EtatPartie, id: PetitBonheurId): number {
  if (PETITS_BONHEURS[id].domaine !== etat.personnalite.favorise) return 1;
  return POIDS_DU_PETIT_BONHEUR_FAVORISE[stadeDe(etat)];
}

/**
 * Après un Soin de `duree` minutes (hors Coucher), peut-être un Petit bonheur : sa chance grandit
 * avec le temps passé, pour en offrir environ un toutes les 2 Journées quel que soit le nombre de
 * Soins, au plus un par Journée et jamais pendant la première (Mamie y guide le Parent).
 * `etat` est l'état après le Soin ; la Case se pose à la suite, à la même heure.
 */
export function tirerUnPetitBonheur(etat: EtatPartie, duree: number): [EtatPartie, Case | undefined] {
  const { journee } = etat;
  if (etat.mamie.premiereJournee || journee.terminee || journee.minute >= FIN_JOURNEE) return [etat, undefined];
  if (journee.journal.some(estUnPetitBonheur)) return [etat, undefined];
  const possibles = petitsBonheursPossibles(etat);
  if (possibles.length === 0) return [etat, undefined];
  const chance = 1 - Math.exp(-CHANCE_D_UN_PETIT_BONHEUR_PAR_MINUTE * duree);
  const [offert, apresTirage] = tirerUneChance(etat.hasard, chance);
  if (!offert) return [{ ...etat, hasard: apresTirage }, undefined];
  const poidsDes = possibles.map((id) => poids(etat, id));
  const [choix, apresChoix] = tirerEntier(apresTirage, poidsDes.reduce((a, b) => a + b, 0));
  let cumul = 0;
  const id = possibles.find((_, i) => (cumul += poidsDes[i]!) > choix)!;
  const [vignette, hasard] = tirerCaseDEvenement(etat, apresChoix, id, expressionDuBebe(etat.jauges));
  const nouveau = !etat.souvenirs.some((s) => s.case.evenement === id);
  const souvenirs = nouveau ? [...etat.souvenirs, { ageSemaines: etat.bebe.ageSemaines, case: vignette }] : etat.souvenirs;
  return [{ ...etat, hasard, souvenirs, journee: { ...journee, journal: [...journee.journal, vignette] } }, vignette];
}
