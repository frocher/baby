import { ageDuBebe } from './age';
import { sceneSpeciale } from './scenes';
import { epanouissementTotal } from './epanouissement';
import type { Case, Domaine, EtatPartie } from './etat';
import {
  AGE_DES_ALIMENTS,
  AGE_DU_LIT,
  AVANCE_EN_SEMAINES,
  PRIME_DE_PREMIERE_FOIS,
  RETARD_MAXIMAL_EN_MOIS,
  SEUILS_DES_PREMIERES_FOIS,
} from './regles';
import type { Deblocage } from './soins';
import { varianteSansTirage, VARIANTES_D_UN_EVENEMENT } from './textes';

export type PremiereFoisId =
  | 'premierSourire'
  | 'premierRire'
  | 'attrapeUnObjet'
  | 'premiereDent'
  | 'premierBabillage'
  | 'seTientAssis'
  | 'quatrePattes'
  | 'premierMot'
  | 'premiersPas'
  | 'premierBisou'
  | 'mangeSeul'
  | 'premierGribouillage'
  | 'seLaveLesMains'
  | 'premierePhrase'
  | 'propreLeJour';

/** Une Première fois vécue, telle que l'Album la garde. */
export interface PremiereFoisVecue {
  id: PremiereFoisId;
  /** Âge du Bébé ce jour-là. */
  ageSemaines: number;
  /** Sa grande Case, telle qu'elle s'est posée sur la Planche. */
  case: Case;
}

interface DefinitionPremiereFois {
  /** Le Domaine dont le seuil compte, ou l'Épanouissement total. */
  condition: Domaine | 'total';
  /** Âge minimum, en mois. */
  moisMinimum: number;
  debloque: readonly Deblocage[];
}

/** Les 15 Premières fois de la spec (section 5.1), dans l'ordre de la table. */
const PREMIERES_FOIS_DE_LA_SPEC: Record<PremiereFoisId, DefinitionPremiereFois> = {
  premierSourire: { condition: 'total', moisMinimum: 1, debloque: [] },
  premierRire: { condition: 'total', moisMinimum: 3, debloque: [] },
  attrapeUnObjet: { condition: 'motricite', moisMinimum: 4, debloque: ['jouetsASaisir'] },
  premiereDent: { condition: 'alimentation', moisMinimum: 6, debloque: ['morceaux'] },
  premierBabillage: { condition: 'langage', moisMinimum: 6, debloque: ['comptines'] },
  seTientAssis: { condition: 'motricite', moisMinimum: 6, debloque: ['chaiseHaute'] },
  quatrePattes: { condition: 'motricite', moisMinimum: 8, debloque: ['exploration'] },
  premierMot: { condition: 'langage', moisMinimum: 10, debloque: ['pot'] },
  premiersPas: { condition: 'motricite', moisMinimum: 12, debloque: ['marcheEnBalade', 'chaussuresDeMarche'] },
  premierBisou: { condition: 'total', moisMinimum: 14, debloque: [] },
  mangeSeul: { condition: 'alimentation', moisMinimum: 15, debloque: ['nourrirSeul'] },
  premierGribouillage: { condition: 'curiosite', moisMinimum: 18, debloque: ['dessin'] },
  seLaveLesMains: { condition: 'hygiene', moisMinimum: 20, debloque: ['seLaveLesMains'] },
  premierePhrase: { condition: 'langage', moisMinimum: 24, debloque: ['histoireLongue'] },
  propreLeJour: { condition: 'hygiene', moisMinimum: 30, debloque: ['culottes'] },
};

export const PREMIERES_FOIS = Object.keys(PREMIERES_FOIS_DE_LA_SPEC) as readonly PremiereFoisId[];

/** Âge minimum d'une Première fois, en mois. */
export function moisMinimum(id: PremiereFoisId): number {
  return PREMIERES_FOIS_DE_LA_SPEC[id].moisMinimum;
}

/**
 * « En avance ! » : arrivée dans les 2 semaines suivant l'âge minimum.
 * L'âge minimum se compte en semaines exactes (1 mois = 13/3 semaines), comme l'âge affiché.
 */
export function premiereFoisEnAvance(id: PremiereFoisId, ageSemaines: number): boolean {
  return ageSemaines - (moisMinimum(id) * 13) / 3 <= AVANCE_EN_SEMAINES;
}

/** Ce que l'âge seul débloque : les aliments à 6 mois, le lit à 18 mois. */
export type DeblocageParAge = 'aliments' | 'lit';

const AGE_DES_DEBLOCAGES: Record<DeblocageParAge, number> = { aliments: AGE_DES_ALIMENTS, lit: AGE_DU_LIT };

/** Un déblocage est acquis : par une Première fois vécue, ou par l'âge. */
export function estDebloque(etat: EtatPartie, deblocage: Deblocage | DeblocageParAge): boolean {
  if (deblocage === 'aliments' || deblocage === 'lit') return etat.bebe.ageSemaines >= AGE_DES_DEBLOCAGES[deblocage];
  return etat.deblocages.includes(deblocage);
}

function cleDeTexte(id: PremiereFoisId, partie: 'bulle' | 'voixOff', variante: number): string {
  return `case.premiereFois.${id}.${partie}.${variante + 1}`;
}

/** Sel de la variante d'une Première fois (voir `varianteSansTirage`). */
const SEL_DES_PREMIERES_FOIS = 0x5eed01;

/** Les clés de texte des grandes Cases de Premières fois. */
export function clesDeTexteDesPremieresFois(): string[] {
  return PREMIERES_FOIS.flatMap((id) =>
    Array.from({ length: VARIANTES_D_UN_EVENEMENT }, (_, i) => [cleDeTexte(id, 'bulle', i), cleDeTexte(id, 'voixOff', i)]).flat(),
  );
}

/**
 * « Jamais ratée, seulement retardée » : passé l'âge minimum, le seuil baisse peu à peu et
 * s'efface tout à fait RETARD_MAXIMAL_EN_MOIS plus tard.
 */
function seuilALAge(id: PremiereFoisId, ageSemaines: number): number {
  const retard = ageSemaines - (moisMinimum(id) * 13) / 3;
  const retardMaximal = (RETARD_MAXIMAL_EN_MOIS * 13) / 3;
  return SEUILS_DES_PREMIERES_FOIS[id] * Math.max(0, 1 - Math.max(0, retard) / retardMaximal);
}

function atteinte(etat: EtatPartie, id: PremiereFoisId): boolean {
  const { condition, moisMinimum } = PREMIERES_FOIS_DE_LA_SPEC[id];
  if (ageDuBebe(etat.bebe.ageSemaines).mois < moisMinimum) return false;
  const valeur = condition === 'total' ? epanouissementTotal(etat.epanouissement) : etat.epanouissement[condition];
  return valeur >= seuilALAge(id, etat.bebe.ageSemaines);
}

/**
 * Après un Soin : la première Première fois (dans l'ordre de la table) dont l'âge et le seuil
 * sont atteints arrive, avec sa grande Case, sa prime et ses déblocages. Une seule par Soin :
 * les suivantes attendent le Soin d'après (jamais ratées, seulement retardées).
 */
export function franchirUnePremiereFois(etat: EtatPartie): [EtatPartie, Case | undefined] {
  const dejaVecues = new Set(etat.premieresFois.map((p) => p.id));
  const id = PREMIERES_FOIS.find((candidate) => !dejaVecues.has(candidate) && atteinte(etat, candidate));
  if (!id) return [etat, undefined];
  // Bulle et voix off d'une même variante, écrites ensemble.
  const variante = varianteSansTirage(etat.hasard, VARIANTES_D_UN_EVENEMENT, SEL_DES_PREMIERES_FOIS);
  const vignette: Case = {
    minute: etat.journee.minute,
    premiereFois: id,
    scene: sceneSpeciale({ type: 'premiereFois', id }),
    bulle: cleDeTexte(id, 'bulle', variante),
    voixOff: cleDeTexte(id, 'voixOff', variante),
    expression: 'content',
  };
  const nouveaux = PREMIERES_FOIS_DE_LA_SPEC[id].debloque.filter((d) => !etat.deblocages.includes(d));
  return [
    {
      ...etat,
      sous: etat.sous + PRIME_DE_PREMIERE_FOIS,
      deblocages: [...etat.deblocages, ...nouveaux],
      premieresFois: [...etat.premieresFois, { id, ageSemaines: etat.bebe.ageSemaines, case: vignette }],
      journee: { ...etat.journee, journal: [...etat.journee.journal, vignette] },
    },
    vignette,
  ];
}
