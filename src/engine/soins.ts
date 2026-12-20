import type { Case, EtatPartie, Jauges } from './etat';
import { tirerEntier } from './hasard';
import { BAISSE_PAR_MINUTE, FIN_JOURNEE } from './regles';

export type SoinId = 'calin' | 'nourrir' | 'changer' | 'coucher';

interface DefinitionSoin {
  duree: number;
  /** Le Coucher : toujours possible, même après 20 h, et il termine la Journée. */
  termineLaJournee?: true;
  /** Effet sur les Jauges, appliqué après leur baisse pendant la durée du Soin. */
  effet: Partial<Jauges>;
}

const SOINS: Record<SoinId, DefinitionSoin> = {
  calin: { duree: 10, effet: { amusement: 15 } },
  nourrir: { duree: 30, effet: { satiete: 45, proprete: -10 } },
  changer: { duree: 15, effet: { proprete: 60 } },
  // Le rituel du soir ; la nuit et ses effets sur la Journée suivante viendront avec #27.
  coucher: { duree: 30, effet: {}, termineLaJournee: true },
};

/** Nombre de variantes de bulle et de voix off par Soin (la spec en vise 6, #41). */
const VARIANTES_DE_TEXTE = 3;

type PartieDeCase = 'bulle' | 'voixOff';

function cleDeTexte(soin: SoinId, partie: PartieDeCase, variante: number): string {
  return `case.${soin}.${partie}.${variante + 1}`;
}

/** Toutes les clés de texte de Case que le moteur peut émettre. */
export function clesDeTexteDesCases(): string[] {
  return SOINS_DISPONIBLES.flatMap((soin) =>
    (['bulle', 'voixOff'] as const).flatMap((partie) =>
      Array.from({ length: VARIANTES_DE_TEXTE }, (_, i) => cleDeTexte(soin, partie, i)),
    ),
  );
}

export interface ResultatSoin {
  etat: EtatPartie;
  /** Les Cases ajoutées à la Planche par ce Soin (celle du Soin, puis celles des Événements qu'il déclenche). */
  cases: Case[];
}

/** Les Soins proposés au Parent, dans l'ordre de la grille. */
export const SOINS_DISPONIBLES = Object.keys(SOINS) as readonly SoinId[];

export function dureeDuSoin(soin: SoinId): number {
  return SOINS[soin].duree;
}

/** Ce que le Soin rend aux Jauges (hors baisse due au temps). */
export function effetDuSoin(soin: SoinId): Partial<Jauges> {
  return SOINS[soin].effet;
}

export function soinTermineLaJournee(soin: SoinId): boolean {
  return SOINS[soin].termineLaJournee === true;
}

export class SoinImpossible extends Error {
  constructor(soin: SoinId) {
    super(soin);
    this.name = 'SoinImpossible';
  }
}

/** Un Soin est grisé s'il finirait après 20 h ; le Coucher reste toujours possible. */
export function soinPossible(etat: EtatPartie, soin: SoinId): boolean {
  if (etat.journee.terminee) return false;
  const { duree, termineLaJournee } = SOINS[soin];
  return termineLaJournee === true || etat.journee.minute + duree <= FIN_JOURNEE;
}

export function appliquerSoin(etat: EtatPartie, soin: SoinId): ResultatSoin {
  if (!soinPossible(etat, soin)) throw new SoinImpossible(soin);
  const { duree, effet, termineLaJournee = false } = SOINS[soin];
  const [bulle, apresBulle] = tirerEntier(etat.hasard, VARIANTES_DE_TEXTE);
  const [voixOff, hasard] = tirerEntier(apresBulle, VARIANTES_DE_TEXTE);
  const nouvelleCase: Case = {
    minute: etat.journee.minute,
    soin,
    bulle: cleDeTexte(soin, 'bulle', bulle),
    voixOff: cleDeTexte(soin, 'voixOff', voixOff),
  };
  const cases = [nouvelleCase];
  return {
    etat: {
      ...etat,
      hasard,
      mamie: { ...etat.mamie, soinsDonnes: etat.mamie.soinsDonnes + 1 },
      jauges: faireEvoluer(etat.jauges, duree, effet),
      journee: {
        ...etat.journee,
        minute: etat.journee.minute + duree,
        terminee: termineLaJournee,
        journal: [...etat.journee.journal, ...cases],
      },
    },
    cases,
  };
}

function faireEvoluer(jauges: Jauges, duree: number, effet: Partial<Jauges>): Jauges {
  const suivante = (nom: keyof Jauges) =>
    borner(jauges[nom] - BAISSE_PAR_MINUTE[nom] * duree + (effet[nom] ?? 0));
  return {
    energie: suivante('energie'),
    satiete: suivante('satiete'),
    proprete: suivante('proprete'),
    amusement: suivante('amusement'),
  };
}

function borner(valeur: number): number {
  return Math.min(100, Math.max(0, valeur));
}
