import type { EtatPartie } from '../engine';
import { dateLocale } from './horloge';
import { MIGRATIONS, VERSION_ACTUELLE, migrer } from './migrations';
import { schemaPartie } from './schema';

export { migrer } from './migrations';

/** Pourquoi une sauvegarde est refusée ; l'interface en fait un message clair. */
export type RaisonDuRefus = 'illisible' | 'pasUneSauvegarde' | 'invalide' | 'tropRecente';

export type Lecture = { ok: true; partie: EtatPartie } | { ok: false; raison: RaisonDuRefus };

/** Migre puis valide un instantané brut (IndexedDB ou fichier importé). */
export function lireInstantane(brut: unknown): Lecture {
  const migre = migrer(brut, MIGRATIONS, VERSION_ACTUELLE);
  if (!migre.ok) return migre;
  const valide = schemaPartie.safeParse(migre.donnees);
  return valide.success ? { ok: true, partie: valide.data } : { ok: false, raison: 'invalide' };
}

/** Marque qui distingue nos fichiers de n'importe quel JSON. */
const APPLICATION = 'bebe-en-cases';

export interface FichierExport {
  nom: string;
  type: 'application/json';
  contenu: string;
}

export function preparerFichierExport(partie: EtatPartie, le: Date): FichierExport {
  const jour = dateLocale(le);
  const prenom = partie.bebe.prenom
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const contenu = JSON.stringify({ application: APPLICATION, exporteLe: le.toISOString(), partie }, null, 2);
  return { nom: `bebe-en-cases-${prenom || 'bebe'}-${jour}.json`, type: 'application/json', contenu };
}

export function lireFichierExport(texte: string): Lecture {
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    return { ok: false, raison: 'illisible' };
  }
  if (typeof brut !== 'object' || brut === null || (brut as { application?: unknown }).application !== APPLICATION) {
    return { ok: false, raison: 'pasUneSauvegarde' };
  }
  return lireInstantane((brut as { partie?: unknown }).partie);
}
