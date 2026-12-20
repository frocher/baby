/** Version de l'instantané écrite par ce code. Reste à 1 tant que rien n'est publié. */
export const VERSION_ACTUELLE = 1;

type Donnees = Record<string, unknown>;
/** `migrations[n]` transforme un instantané de version n en version n + 1. */
export type TableDeMigrations = Record<number, (donnees: Donnees) => Donnees>;

/** Migrations des instantanés publiés. Vide : aucune version antérieure n'a été publiée. */
export const MIGRATIONS: TableDeMigrations = {};

export type ResultatMigration =
  | { ok: true; donnees: Donnees }
  | { ok: false; raison: 'invalide' | 'tropRecente' };

/** Applique dans l'ordre chaque migration, de la version de l'instantané jusqu'à `cible`. */
export function migrer(brut: unknown, migrations: TableDeMigrations, cible: number): ResultatMigration {
  if (typeof brut !== 'object' || brut === null || Array.isArray(brut)) return { ok: false, raison: 'invalide' };
  let donnees = brut as Donnees;
  const version = donnees.version;
  if (typeof version !== 'number' || !Number.isInteger(version)) return { ok: false, raison: 'invalide' };
  if (version > cible) return { ok: false, raison: 'tropRecente' };
  for (let n = version; n < cible; n++) {
    const migration = migrations[n];
    if (!migration) return { ok: false, raison: 'invalide' };
    donnees = migration(donnees);
  }
  return { ok: true, donnees };
}
