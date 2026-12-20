import { get, set } from 'idb-keyval';
import type { EtatPartie } from '../engine';

/**
 * Instantané unique de la partie dans IndexedDB (ADR 0003).
 * Validation zod, migrations et copie de secours viendront avec #37.
 */
const CLE = 'partie';

export async function chargerPartie(): Promise<EtatPartie | undefined> {
  const instantane = await get<EtatPartie>(CLE);
  return instantane?.version === 1 ? instantane : undefined;
}

export async function enregistrerPartie(etat: EtatPartie): Promise<void> {
  await set(CLE, etat);
}
