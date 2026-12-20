import type { Case, Coucher, EtatPartie, Jauges } from './etat';
import { tirerEntier, type Hasard } from './hasard';
import { BAISSE_PAR_MINUTE, DEBUT_SOINS_DU_SOIR, FIN_JOURNEE } from './regles';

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
  // Le rituel du soir : ses effets sur l'énergie du lendemain sont appliqués à l'ouverture de la Journée suivante.
  coucher: { duree: 30, effet: {}, termineLaJournee: true },
};

/** Nombre de variantes de bulle et de voix off par Soin (la spec en vise 6, #41). */
const VARIANTES_DE_TEXTE = 3;

type PartieDeCase = 'bulle' | 'voixOff';

/** Ce que raconte une Case : un Soin, ou le Coucher forcé (le Bébé s'endort seul). */
type SujetDeCase = SoinId | 'coucherForce';

function cleDeTexte(sujet: SujetDeCase, partie: PartieDeCase, variante: number): string {
  return `case.${sujet}.${partie}.${variante + 1}`;
}

/** Toutes les clés de texte de Case que le moteur peut émettre. */
export function clesDeTexteDesCases(): string[] {
  const sujets: SujetDeCase[] = [...SOINS_DISPONIBLES, 'coucherForce'];
  return sujets.flatMap((soin) =>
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
  const [caseDuSoin, hasard] = tirerCase(etat.hasard, etat.journee.minute, soin, soin);
  const minute = etat.journee.minute + duree;
  const cases = [caseDuSoin];
  let apres: EtatPartie = {
    ...etat,
    hasard,
    mamie: { ...etat.mamie, soinsDonnes: etat.mamie.soinsDonnes + 1 },
    jauges: faireEvoluer(etat.jauges, duree, effet),
    journee: {
      ...etat.journee,
      minute,
      terminee: termineLaJournee,
      coucher: termineLaJournee ? qualiteDuCoucher(etat.journee.journal) : null,
      journal: [...etat.journee.journal, caseDuSoin],
    },
  };
  if (!termineLaJournee && minute >= FIN_JOURNEE) {
    // À 20 h, le Bébé s'endort seul.
    const [caseDuCoucher, hasardApres] = tirerCase(apres.hasard, minute, 'coucher', 'coucherForce');
    cases.push(caseDuCoucher);
    apres = {
      ...apres,
      hasard: hasardApres,
      journee: { ...apres.journee, terminee: true, coucher: 'force', journal: [...apres.journee.journal, caseDuCoucher] },
    };
  }
  return { etat: apres, cases };
}

/** Tire la bulle puis la voix off d'une Case : l'ordre des tirages fait partie du déterminisme. */
function tirerCase(hasard: Hasard, minute: number, soin: SoinId, sujet: SujetDeCase): [Case, Hasard] {
  const [bulle, apresBulle] = tirerEntier(hasard, VARIANTES_DE_TEXTE);
  const [voixOff, apresVoixOff] = tirerEntier(apresBulle, VARIANTES_DE_TEXTE);
  return [
    { minute, soin, bulle: cleDeTexte(sujet, 'bulle', bulle), voixOff: cleDeTexte(sujet, 'voixOff', voixOff) },
    apresVoixOff,
  ];
}

function qualiteDuCoucher(journal: readonly Case[]): Coucher {
  const soinsDuSoir = journal.some((c) => c.minute >= DEBUT_SOINS_DU_SOIR && !SOINS[c.soin].termineLaJournee);
  return soinsDuSoir ? 'soigne' : 'bacle';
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
