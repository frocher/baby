/** L'horloge de l'appareil, lue côté application : le moteur ne la lit jamais lui-même. */
import { formaterJour, type MomentLocal } from '../engine';

/** La date et l'heure locales de l'appareil. */
export function maintenant(date = new Date()): MomentLocal {
  return {
    annee: date.getFullYear(),
    mois: date.getMonth() + 1,
    jour: date.getDate(),
    heure: date.getHours(),
    minute: date.getMinutes(),
  };
}

/** La date locale (AAAA-MM-JJ), au format des jours de jeu. */
export function dateLocale(date: Date): string {
  return formaterJour(maintenant(date));
}
