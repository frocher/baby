import type { EtatPartie } from '../engine';
import type { SuiviSauvegarde } from './preferences';

/** Règles du suivi des sauvegardes côté Parent (spec §10.4). Fonctions pures. */

/** Toutes les combien de Journées jouées le jeu rappelle d'exporter. */
export const JOURNEES_ENTRE_RAPPELS = 7;

export type RappelExport = 'journees' | 'rentree';

/** À appeler quand une Journée se termine par un Coucher. */
export function apresJourneeJouee(suivi: SuiviSauvegarde): SuiviSauvegarde {
  const premierCoucher = !suivi.persistanceDemandee;
  return {
    ...suivi,
    journeesJouees: suivi.journeesJouees + 1,
    persistanceDemandee: true,
    invitationInstallation: premierCoucher || suivi.invitationInstallation,
  };
}

/** À appeler à chaque Rentrée (#34). */
export function apresRentree(suivi: SuiviSauvegarde): SuiviSauvegarde {
  return { ...suivi, rentreeAExporter: true, rappelReporteJusqua: 0 };
}

export function apresExport(suivi: SuiviSauvegarde, le: Date): SuiviSauvegarde {
  return {
    ...suivi,
    dernierExport: le.toISOString(),
    journeesAuDernierExport: suivi.journeesJouees,
    rentreeAExporter: false,
    rappelReporteJusqua: 0,
  };
}

/** « Plus tard » : le rappel revient à la Journée jouée suivante. */
export function reporterRappel(suivi: SuiviSauvegarde): SuiviSauvegarde {
  return { ...suivi, rappelReporteJusqua: suivi.journeesJouees + 1 };
}

export function rappelExport(suivi: SuiviSauvegarde): RappelExport | null {
  if (suivi.journeesJouees < suivi.rappelReporteJusqua) return null;
  if (suivi.rentreeAExporter) return 'rentree';
  return suivi.journeesJouees - suivi.journeesAuDernierExport >= JOURNEES_ENTRE_RAPPELS ? 'journees' : null;
}

/**
 * Vrai si une Journée commencée s'est terminée entre deux états : par un Coucher,
 * ou d'un Coucher forcé quand le jour de jeu suivant l'a remplacée.
 */
export function journeeTerminee(avant: EtatPartie | undefined, apres: EtatPartie | undefined): boolean {
  if (!avant || !apres || avant.journee.terminee || avant.journee.jour === null) return false;
  return apres.journee.terminee || apres.journee.jour !== avant.journee.jour;
}
