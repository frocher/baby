import { get, set, setMany } from 'idb-keyval';
import type { EtatPartie } from '../engine';
import { lireInstantane } from './instantane';
import { lirePreferences, type Preferences } from './preferences';

/**
 * Instantané unique de la partie dans IndexedDB (ADR 0003), validé et migré à chaque lecture.
 * Chaque écriture garde la sauvegarde précédente comme copie de secours.
 */
const CLE = 'partie';
const CLE_SECOURS = 'partie-secours';
const CLE_PREFERENCES = 'preferences';

async function lire(cle: string): Promise<EtatPartie | undefined> {
  const lu = lireInstantane(await get(cle));
  return lu.ok ? lu.partie : undefined;
}

/** La partie en cours ; la copie de secours si la sauvegarde principale est abîmée. */
export async function chargerPartie(): Promise<EtatPartie | undefined> {
  return (await lire(CLE)) ?? (await lire(CLE_SECOURS));
}

export async function chargerCopieDeSecours(): Promise<EtatPartie | undefined> {
  return lire(CLE_SECOURS);
}

/** Enregistre la partie (Soin, Naissance ou import) ; l'ancienne devient la copie de secours. */
export async function enregistrerPartie(etat: EtatPartie): Promise<void> {
  const precedente = await get(CLE);
  // Une sauvegarde abîmée ne doit pas écraser une copie de secours valide ; une sauvegarde
  // d'une version plus récente (écrite par un autre onglet à jour) est gardée en copie.
  const lue = precedente === undefined ? undefined : lireInstantane(precedente);
  const garderPrecedente = lue !== undefined && (lue.ok || lue.raison === 'tropRecente');
  await setMany(garderPrecedente ? [[CLE_SECOURS, precedente], [CLE, etat]] : [[CLE, etat]]);
}

export async function chargerPreferences(): Promise<Preferences> {
  return lirePreferences(await get(CLE_PREFERENCES));
}

export async function enregistrerPreferences(preferences: Preferences): Promise<void> {
  await set(CLE_PREFERENCES, preferences);
}
