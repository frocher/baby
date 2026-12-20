import { colisDeMamie } from './boutique';
import type { CaseSpeciale, EtatPartie } from './etat';
import { ageDuBebe } from './age';
import { passerLaNuit } from './imprevus';
import { avecLaMeteo } from './meteo';
import { caseDeLaVeille, derniereJournee, faireLaRentree, SEL_DE_LA_VEILLE, veilleDeLaRentree } from './rentree';
import { sceneSpeciale } from './scenes';
import { varianteSansTirage, VARIANTES_D_UN_EVENEMENT } from './textes';
import {
  ALLOCATION,
  ANNIVERSAIRES,
  DEBUT_JOURNEE,
  ENERGIE_AU_REVEIL,
  MALUS_COUCHER_RATE,
  OUBLI_DE_LA_LASSITUDE,
  SEMAINES_PAR_JOURNEE,
} from './regles';

/** Date et heure locales de l'appareil, telles que l'interface les lit à l'ouverture. */
export interface MomentLocal {
  annee: number;
  /** De 1 (janvier) à 12. */
  mois: number;
  jour: number;
  heure: number;
  minute: number;
}

/** Heure locale à laquelle commence un nouveau jour de jeu. */
const HEURE_DU_LENDEMAIN = 4;

/**
 * Une date au format AAAA-MM-JJ : le seul format des jours de jeu et des dates réelles de la partie.
 * L'ordre alphabétique de ces chaînes est l'ordre chronologique.
 */
export function formaterJour({ annee, mois, jour }: Pick<MomentLocal, 'annee' | 'mois' | 'jour'>): string {
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${String(annee).padStart(4, '0')}-${deux(mois)}-${deux(jour)}`;
}

/** La date locale décalée de 4 h : avant 4 h du matin, on est encore la veille. */
export function jourDeJeu(moment: MomentLocal): string {
  const decalage = moment.heure < HEURE_DU_LENDEMAIN ? 1 : 0;
  // Date.UTC normalise le jour 0 en dernier jour du mois précédent ; aucun fuseau n'intervient.
  const date = new Date(Date.UTC(moment.annee, moment.mois - 1, moment.jour - decalage));
  return formaterJour({ annee: date.getUTCFullYear(), mois: date.getUTCMonth() + 1, jour: date.getUTCDate() });
}

/**
 * À chaque ouverture du jeu : commence la Journée si elle ne l'est pas encore,
 * la reprend telle quelle le même jour de jeu.
 */
export function ouvrir(etat: EtatPartie, maintenant: MomentLocal): EtatPartie {
  const jour = jourDeJeu(maintenant);
  // Après la Rentrée, le Bébé a rejoint la Famille : plus aucune Journée ne s'ouvre pour lui.
  if (etat.rentree) return etat;
  if (!etat.journee.jour) {
    const { apresLe, ...journee } = etat.journee;
    if (apresLe !== undefined && jour <= apresLe) return etat;
    return avecLaMeteo({ ...etat, sous: etat.sous + ALLOCATION, journee: { ...journee, jour } });
  }
  // Dates ISO : l'ordre alphabétique est l'ordre chronologique.
  if (jour <= etat.journee.jour) return etat;
  // La dernière Journée laissée en plan : la Rentrée a lieu quand même, au lendemain réel.
  if (derniereJournee(etat.bebe.ageSemaines)) return faireLaRentree(etat)[0];
  return journeeSuivante(etat, jour);
}

/** Une seule Journée nouvelle, quel que soit le nombre de jours manqués : le Bébé ne vieillit pas pendant l'absence. */
function journeeSuivante(etat: EtatPartie, jour: string): EtatPartie {
  // Une Journée encore en cours se termine par un Coucher forcé.
  const coucher = etat.journee.terminee ? etat.journee.coucher : 'force';
  const energie = ENERGIE_AU_REVEIL - (coucher === 'soigne' ? 0 : MALUS_COUCHER_RATE);
  const ageSemaines = etat.bebe.ageSemaines + SEMAINES_PAR_JOURNEE;
  return colisDeMamie(passerLaNuit(avecLaMeteo({
    ...etat,
    sous: etat.sous + ALLOCATION,
    jauges: { ...etat.jauges, energie },
    lassitude: oublier(etat.lassitude),
    bebe: { ...etat.bebe, ageSemaines },
    mamie: { ...etat.mamie, premiereJournee: false },
    journee: {
      minute: DEBUT_JOURNEE,
      terminee: false,
      journal: [],
      jour,
      coucher: null,
      meteo: null,
      ...ouvertureDAnniversaire(etat.bebe.ageSemaines, ageSemaines, varianteSansTirage(etat.hasard, VARIANTES_D_UN_EVENEMENT, SEL_DES_ANNIVERSAIRES)),
      ...(veilleDeLaRentree(ageSemaines) && {
        ouverture: caseDeLaVeille(varianteSansTirage(etat.hasard, VARIANTES_D_UN_EVENEMENT, SEL_DE_LA_VEILLE)),
      }),
    },
  })));
}

/** À 12 et 24 mois, une Case offerte (sans prendre de temps) ouvre la Journée qui franchit l'âge. */
function ouvertureDAnniversaire(avant: number, apres: number, variante: number): { ouverture?: CaseSpeciale } {
  const mois = ANNIVERSAIRES.find((m) => ageDuBebe(avant).mois < m && ageDuBebe(apres).mois >= m);
  return mois === undefined
    ? {}
    : { ouverture: { ...caseDAnniversaire(mois, variante), scene: sceneSpeciale({ type: 'anniversaire', ans: mois / 12 }) } };
}

/** Sel de la variante d'un anniversaire (voir `varianteSansTirage`). */
const SEL_DES_ANNIVERSAIRES = 0x5eed02;

function caseDAnniversaire(mois: number, variante: number): CaseSpeciale {
  return {
    recitatif: `case.anniversaire.${mois}.recitatif`,
    bulle: `case.anniversaire.${mois}.bulle.${variante + 1}`,
    voixOff: `case.anniversaire.${mois}.voixOff.${variante + 1}`,
  };
}

/** Les clés de texte des Cases d'anniversaire. */
export function clesDeTexteDesAnniversaires(): string[] {
  return [
    ...new Set(ANNIVERSAIRES.flatMap((mois) => Array.from({ length: VARIANTES_D_UN_EVENEMENT }, (_, i) => Object.values(caseDAnniversaire(mois, i))).flat())),
  ];
}

/** La Lassitude s'atténue chaque nuit. */
function oublier(lassitude: Record<string, number>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(lassitude)
      .map(([objet, utilisations]) => [objet, Math.floor(utilisations * OUBLI_DE_LA_LASSITUDE)] as const)
      .filter(([, utilisations]) => utilisations > 0),
  );
}
