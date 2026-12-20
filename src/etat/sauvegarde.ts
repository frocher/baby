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
/** La partie remplacée par le dernier import : elle ne tourne pas avec les Soins suivants. */
const CLE_AVANT_IMPORT = 'partie-avant-import';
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

/**
 * Enregistre une partie importée : la partie qu'elle remplace est gardée à part, jusqu'au prochain
 * import, pour que le Parent puisse revenir en arrière même après quelques Soins (spec §15, US 94).
 */
export async function enregistrerImport(etat: EtatPartie): Promise<void> {
  const remplacee = await lire(CLE);
  if (remplacee) await set(CLE_AVANT_IMPORT, remplacee);
  await enregistrerPartie(etat);
}

/** La partie qu'a remplacée le dernier import, s'il y en a une. */
export async function chargerPartieDAvantLImport(): Promise<EtatPartie | undefined> {
  return lire(CLE_AVANT_IMPORT);
}

/**
 * Revient à la partie d'avant l'import ; la partie en cours prend sa place, pour qu'on puisse
 * encore changer d'avis. Renvoie la partie restaurée (rien s'il n'y a pas eu d'import).
 */
export async function restaurerPartieDAvantLImport(): Promise<EtatPartie | undefined> {
  const avant = await chargerPartieDAvantLImport();
  if (!avant) return undefined;
  const actuelle = await lire(CLE);
  await enregistrerPartie(avant);
  if (actuelle) await set(CLE_AVANT_IMPORT, actuelle);
  return avant;
}

export async function chargerPreferences(): Promise<Preferences> {
  return lirePreferences(await get(CLE_PREFERENCES));
}

export async function enregistrerPreferences(preferences: Preferences): Promise<void> {
  await set(CLE_PREFERENCES, preferences);
}
