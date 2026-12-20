/**
 * Les Imprévus (spec, section 4.2) : des Événements qui demandent un Soin. Le catalogue est
 * une table de données ; le moteur la lit pour savoir quels Imprévus peuvent arriver après
 * un Soin, quel Soin y répond et quelle Jauge baisse plus vite tant qu'il attend.
 */
import { STADES, stadeDuBebe, type Stade } from './age';
import { expressionDuBebe } from './epanouissement';
import type { Case, Domaine, Epanouissement, EtatPartie, Jauges } from './etat';
import { tirerEntier, tirerUneChance } from './hasard';
import { estJouetOuLivre, JOUETS_ET_LIVRES, objetsSortis, type DoudouId, type JouetOuLivre } from './objets';
import { moisMinimum, type PremiereFoisId } from './premieresFois';
import {
  PLEURS_DU_SOIR,
  POUSSEE_DENTAIRE,
  SEUIL_DE_LA_GROSSE_COLERE,
  BONUS_DE_REPONSE_IMMEDIATE,
  CHANCE_D_UN_REVEIL_NOCTURNE,
  CHANCES_DES_IMPREVUS,
  DUREE_DE_REFERENCE_DES_IMPREVUS,
  IMPREVUS_PAR_JOURNEE,
  MALUS_DU_REVEIL_NOCTURNE,
  NUITS_CALMES_AVANT_UN_REVEIL,
} from './regles';
import { soinPossible, tirerCaseDEvenement, type SoinId } from './soins';

export type ImprevuId =
  | 'coucheSale'
  | 'rotRate'
  | 'pleursDuSoir'
  | 'pousseeDentaire'
  | 'pureePartout'
  | 'doudouPerdu'
  | 'grosBobo'
  | 'grosseColere'
  | 'petitAccident'
  | 'fresqueMurale';

/** Le réveil nocturne : un Imprévu de la nuit, montré en tête de la Journée suivante, sans Soin à donner. */
export type ImprevuDeLaNuit = 'reveilNocturne';

/** Un Imprévu qui attend sa réponse ; il s'efface au Coucher. */
export interface ImprevuEnAttente {
  id: ImprevuId;
  /** Aucun Soin n'a encore été donné depuis qu'il est arrivé : y répondre maintenant rapporte un bonus. */
  immediat: boolean;
}

/** Quand un Imprévu peut arriver : toutes ses conditions doivent être remplies. */
export interface ConditionDImprevu {
  /** Les Stades où il arrive. */
  stades: readonly Stade[];
  /** Il suit l'un de ces Soins (sinon, n'importe lequel). */
  apres?: readonly SoinId[];
  /** Seulement une fois cette Première fois vécue. */
  depuis?: PremiereFoisId;
  /** Plus jamais une fois cette Première fois vécue. */
  jusqua?: PremiereFoisId;
  /** Autour de cette Première fois : de quelques semaines avant son âge minimum à quelques semaines après qu'elle est vécue. */
  autourDe?: { premiereFois: PremiereFoisId; semainesAvant: number; semainesApres: number };
  /** Une Jauge sous ce niveau (après le Soin). */
  jaugeSous?: { jauge: keyof Jauges; seuil: number };
  /** Pas avant cette heure du Bébé (en minutes). */
  desLaMinute?: number;
  /** Le Bébé a son Doudou préféré sous la main (c'est lui qu'il perd). */
  doudou?: true;
  /** Le Soin s'est fait avec un jouet de dessin. */
  dessin?: true;
}

export interface DefinitionImprevu {
  condition: ConditionDImprevu;
  /** Les Soins qui y répondent. */
  reponses: readonly SoinId[];
  /** La Jauge qui baisse plus vite tant qu'il attend. */
  jauge: keyof Jauges;
  /** Le Domaine qui gagne le bonus d'une réponse immédiate. */
  domaine: Domaine;
}

/** Les 10 Imprévus de la Journée (le 11ᵉ, le réveil nocturne, arrive la nuit). */
export const IMPREVUS: Readonly<Record<ImprevuId, DefinitionImprevu>> = {
  coucheSale: {
    condition: { stades: STADES, apres: ['nourrir'], jusqua: 'propreLeJour' },
    reponses: ['changer'],
    jauge: 'proprete',
    domaine: 'hygiene',
  },
  rotRate: {
    condition: { stades: ['0-6'], apres: ['nourrir'] },
    reponses: ['changer'],
    jauge: 'proprete',
    domaine: 'hygiene',
  },
  pleursDuSoir: {
    condition: {
      stades: ['0-6'],
      jaugeSous: { jauge: 'amusement', seuil: PLEURS_DU_SOIR.seuilDAmusement },
      desLaMinute: PLEURS_DU_SOIR.desLaMinute,
    },
    reponses: ['calin'],
    jauge: 'amusement',
    domaine: 'langage',
  },
  pousseeDentaire: {
    condition: { stades: ['6-12', '12-18'], autourDe: { premiereFois: 'premiereDent', ...POUSSEE_DENTAIRE } },
    reponses: ['calin'],
    jauge: 'amusement',
    domaine: 'langage',
  },
  pureePartout: {
    condition: { stades: ['6-12', '12-18'], apres: ['nourrir'] },
    reponses: ['bain'],
    jauge: 'proprete',
    domaine: 'hygiene',
  },
  doudouPerdu: {
    condition: { stades: STADES, doudou: true },
    reponses: ['calin'],
    jauge: 'amusement',
    domaine: 'langage',
  },
  grosBobo: {
    condition: { stades: ['12-18', '18-36'], depuis: 'premiersPas', apres: ['balade', 'jouer'] },
    reponses: ['calin'],
    jauge: 'amusement',
    domaine: 'motricite',
  },
  grosseColere: {
    condition: { stades: ['18-36'], jaugeSous: { jauge: 'energie', seuil: SEUIL_DE_LA_GROSSE_COLERE } },
    reponses: ['sieste', 'calin'],
    jauge: 'energie',
    domaine: 'langage',
  },
  petitAccident: {
    condition: { stades: STADES, depuis: 'premierMot', jusqua: 'propreLeJour', apres: ['nourrir'] },
    reponses: ['pot'],
    jauge: 'proprete',
    domaine: 'hygiene',
  },
  fresqueMurale: {
    condition: { stades: ['18-36'], depuis: 'premierGribouillage', apres: ['jouer'], dessin: true },
    reponses: ['bain'],
    jauge: 'proprete',
    domaine: 'curiosite',
  },
};

export const IDS_DES_IMPREVUS = Object.keys(IMPREVUS) as readonly ImprevuId[];

/** L'Imprévu qui attend une réponse, s'il y en a un. */
export function imprevuEnAttente(etat: EtatPartie): ImprevuId | undefined {
  return etat.journee.imprevu?.id;
}

/** Les Soins qui répondent à l'Imprévu en attente (mis en évidence dans la grille). */
export function soinsQuiRepondent(etat: EtatPartie): readonly SoinId[] {
  const id = imprevuEnAttente(etat);
  return id === undefined ? [] : IMPREVUS[id].reponses;
}

/** Ce que fait un Soin à l'Imprévu en attente. */
export interface EffetSurLImprevu {
  /** L'Imprévu qui attend encore après ce Soin. */
  imprevu: ImprevuEnAttente | undefined;
  /** La Jauge qui baisse plus vite pendant ce Soin (l'Imprévu n'est pas résolu). */
  acceleree: keyof Jauges | undefined;
  /** Le bonus d'une réponse immédiate. */
  bonus: Partial<Epanouissement>;
  /** Doudou perdu : le bon doudou est retrouvé, le Doudou préféré est découvert. */
  doudouRetrouve?: DoudouId;
  /** Doudou perdu : ce doudou n'était pas le bon, le Bébé boude. */
  doudouEcarte?: DoudouId;
}

/** Le Soin répond-il à l'Imprévu en attente ? Doudou perdu demande en plus le bon doudou. */
export function repondreALImprevu(etat: EtatPartie, soin: SoinId, doudou: DoudouId | undefined): EffetSurLImprevu {
  const enAttente = etat.journee.imprevu;
  if (!enAttente) return { imprevu: undefined, acceleree: undefined, bonus: {} };
  const { reponses, jauge, domaine } = IMPREVUS[enAttente.id];
  const attend = { imprevu: { id: enAttente.id, immediat: false }, acceleree: jauge, bonus: {} };
  if (!reponses.includes(soin)) return attend;
  if (enAttente.id === 'doudouPerdu' && doudou !== etat.doudouPrefere) {
    return doudou === undefined ? attend : { ...attend, doudouEcarte: doudou };
  }
  return {
    imprevu: undefined,
    acceleree: undefined,
    bonus: enAttente.immediat ? { [domaine]: BONUS_DE_REPONSE_IMMEDIATE } : {},
    ...(enAttente.id === 'doudouPerdu' && doudou !== undefined && { doudouRetrouve: doudou }),
  };
}

/** La Case raconte-t-elle un Imprévu de la Journée (hors réveil nocturne) ? */
export function estUnImprevuDeLaJournee(vignette: Pick<Case, 'evenement'>): boolean {
  return vignette.evenement !== undefined && vignette.evenement in IMPREVUS;
}

/**
 * La Case raconte-t-elle un Imprévu, de la Journée ou de la nuit ? Le réveil nocturne en est un,
 * mais il ne demande aucun Soin : il ne compte ni dans le plafond de 2 Imprévus par Journée,
 * ni dans la cible de 1 à 2 Imprévus par Journée (spec §4.1).
 */
export function estUnImprevu(vignette: Pick<Case, 'evenement'>): boolean {
  return estUnImprevuDeLaJournee(vignette) || vignette.evenement === 'reveilNocturne';
}

/** Le Soin qui vient de se terminer, tel que les conditions des Imprévus le lisent. */
interface SoinTermine {
  soin: SoinId;
  /** Le jouet ou le livre du Soin. */
  objet: string | undefined;
  /** Les minutes que le Soin a duré. */
  duree: number;
}

function conditionRemplie(etat: EtatPartie, { stades, apres, depuis, jusqua, autourDe, jaugeSous, desLaMinute, doudou, dessin }: ConditionDImprevu, fait: SoinTermine): boolean {
  const vecue = (id: PremiereFoisId) => etat.premieresFois.find((p) => p.id === id);
  const age = etat.bebe.ageSemaines;
  if (!stades.includes(stadeDuBebe(age))) return false;
  if (apres && !apres.includes(fait.soin)) return false;
  if (depuis && !vecue(depuis)) return false;
  if (jusqua && vecue(jusqua)) return false;
  if (autourDe) {
    const debut = (moisMinimum(autourDe.premiereFois) * 13) / 3 - autourDe.semainesAvant;
    const fin = (vecue(autourDe.premiereFois)?.ageSemaines ?? Infinity) + autourDe.semainesApres;
    if (age < debut || age > fin) return false;
  }
  if (jaugeSous && etat.jauges[jaugeSous.jauge] >= jaugeSous.seuil) return false;
  if (desLaMinute !== undefined && etat.journee.minute < desLaMinute) return false;
  if (doudou && (etat.doudouPrefere === null || !objetsSortis(etat).includes(etat.doudouPrefere))) return false;
  if (dessin && !jouetDeDessin(fait.objet)) return false;
  return true;
}

function jouetDeDessin(objet: string | undefined): boolean {
  if (objet === undefined || !estJouetOuLivre(objet)) return false;
  const definition: JouetOuLivre = JOUETS_ET_LIVRES[objet];
  return definition.deblocage === 'dessin';
}

/** Les Imprévus qui peuvent arriver après ce Soin. */
function imprevusPossibles(etat: EtatPartie, fait: SoinTermine): ImprevuId[] {
  if (etat.mamie.premiereJournee || etat.journee.terminee || etat.journee.imprevu) return [];
  if (etat.journee.journal.filter(estUnImprevuDeLaJournee).length >= IMPREVUS_PAR_JOURNEE) return [];
  // Jamais un Imprévu auquel le Parent ne pourrait pas répondre (consommable épuisé, trop tard).
  return IDS_DES_IMPREVUS.filter(
    (id) => conditionRemplie(etat, IMPREVUS[id].condition, fait) && IMPREVUS[id].reponses.some((soin) => soinPossible(etat, soin)),
  );
}

const PRECISION_DU_TIRAGE = 1_000_000;

/**
 * La chance d'un Imprévu après ce Soin. Celui qui suit un Soin précis (couche sale après Nourrir…)
 * a sa chance à chaque fois ; les autres (pleurs du soir, doudou perdu…) arrivent avec le temps :
 * leur chance croît avec la durée du Soin, pour qu'enchaîner des Soins courts n'en attire pas plus.
 */
function chanceDeLImprevu(id: ImprevuId, fait: SoinTermine): number {
  const chance = CHANCES_DES_IMPREVUS[id];
  return IMPREVUS[id].condition.apres ? chance : (chance * fait.duree) / DUREE_DE_REFERENCE_DES_IMPREVUS;
}

/**
 * Après chaque Soin (hors Coucher), un tirage à graine parmi les Imprévus dont la condition est
 * remplie et dont un Soin de réponse est possible : chacun a sa chance, et il n'en arrive qu'un.
 * Pas d'Imprévu pendant la toute première
 * Journée (Mamie y guide le Parent), ni tant qu'un autre attend, ni au-delà de 2 par Journée.
 * `etat` est l'état après le Soin ; l'Imprévu se pose en Case haute à la suite.
 */
export function tirerUnImprevu(etat: EtatPartie, fait: SoinTermine): [EtatPartie, Case | undefined] {
  const possibles = imprevusPossibles(etat, fait);
  if (possibles.length === 0) return [etat, undefined];
  const [tirage, apresTirage] = tirerEntier(etat.hasard, PRECISION_DU_TIRAGE);
  let cumul = 0;
  const id = possibles.find((candidat) => {
    cumul += chanceDeLImprevu(candidat, fait) * PRECISION_DU_TIRAGE;
    return tirage < cumul;
  });
  if (id === undefined) return [{ ...etat, hasard: apresTirage }, undefined];
  const [vignette, hasard] = tirerCaseDEvenement(etat, apresTirage, id, expressionDuBebe(etat.jauges));
  return [
    {
      ...etat,
      hasard,
      journee: { ...etat.journee, journal: [...etat.journee.journal, vignette], imprevu: { id, immediat: true } },
    },
    vignette,
  ];
}

/**
 * La nuit, au matin d'une nouvelle Journée : peut-être un réveil nocturne, au plus une Journée
 * sur 5. « Nuit agitée… » devient la première Case de la Journée et le Bébé démarre avec moins
 * d'énergie ; il n'y a rien à faire.
 */
export function passerLaNuit(etat: EtatPartie): EtatPartie {
  if (etat.nuitsCalmes < NUITS_CALMES_AVANT_UN_REVEIL) return { ...etat, nuitsCalmes: etat.nuitsCalmes + 1 };
  const [agitee, apresTirage] = tirerUneChance(etat.hasard, CHANCE_D_UN_REVEIL_NOCTURNE);
  if (!agitee) return { ...etat, hasard: apresTirage, nuitsCalmes: etat.nuitsCalmes + 1 };
  const jauges = { ...etat.jauges, energie: Math.max(0, etat.jauges.energie - MALUS_DU_REVEIL_NOCTURNE) };
  const [vignette, hasard] = tirerCaseDEvenement(etat, apresTirage, 'reveilNocturne', expressionDuBebe(jauges));
  return { ...etat, hasard, jauges, nuitsCalmes: 0, journee: { ...etat.journee, journal: [vignette, ...etat.journee.journal] } };
}
