import { colisDeMamie } from './boutique';
import type { EtatPartie } from './etat';
import {
  ALLOCATION,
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

/** La date locale décalée de 4 h : avant 4 h du matin, on est encore la veille. */
export function jourDeJeu(moment: MomentLocal): string {
  const decalage = moment.heure < HEURE_DU_LENDEMAIN ? 1 : 0;
  // Date.UTC normalise le jour 0 en dernier jour du mois précédent ; aucun fuseau n'intervient.
  const date = new Date(Date.UTC(moment.annee, moment.mois - 1, moment.jour - decalage));
  return date.toISOString().slice(0, 10);
}

/**
 * À chaque ouverture du jeu : commence la Journée si elle ne l'est pas encore,
 * la reprend telle quelle le même jour de jeu.
 */
export function ouvrir(etat: EtatPartie, maintenant: MomentLocal): EtatPartie {
  const jour = jourDeJeu(maintenant);
  if (!etat.journee.jour) return { ...etat, sous: etat.sous + ALLOCATION, journee: { ...etat.journee, jour } };
  // Dates ISO : l'ordre alphabétique est l'ordre chronologique.
  if (jour <= etat.journee.jour) return etat;
  return journeeSuivante(etat, jour);
}

/** Une seule Journée nouvelle, quel que soit le nombre de jours manqués : le Bébé ne vieillit pas pendant l'absence. */
function journeeSuivante(etat: EtatPartie, jour: string): EtatPartie {
  // Une Journée encore en cours se termine par un Coucher forcé.
  const coucher = etat.journee.terminee ? etat.journee.coucher : 'force';
  const energie = ENERGIE_AU_REVEIL - (coucher === 'soigne' ? 0 : MALUS_COUCHER_RATE);
  return colisDeMamie({
    ...etat,
    jauges: { ...etat.jauges, energie },
    lassitude: oublier(etat.lassitude),
    sous: etat.sous + ALLOCATION,
    bebe: { ...etat.bebe, ageSemaines: etat.bebe.ageSemaines + SEMAINES_PAR_JOURNEE },
    mamie: { ...etat.mamie, premiereJournee: false },
    journee: { minute: DEBUT_JOURNEE, terminee: false, journal: [], jour, coucher: null },
  });
}

/** La Lassitude s'atténue chaque nuit. */
function oublier(lassitude: Record<string, number>): Record<string, number> {
  return Object.fromEntries(
    Object.entries(lassitude)
      .map(([objet, utilisations]) => [objet, Math.floor(utilisations * OUBLI_DE_LA_LASSITUDE)] as const)
      .filter(([, utilisations]) => utilisations > 0),
  );
}
