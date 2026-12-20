import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fr from './fr.json';

/**
 * Extraction automatique des messages (spec §15, i18n) : les identifiants que l'interface écrit en
 * clair (`<FormattedMessage id="…">`, `formatMessage({ id: '…' })`) sont relevés dans les sources
 * et confrontés au catalogue. Les identifiants construits (`objet.${objet}`) le sont par leur
 * préfixe ; ceux que le moteur émet sont vérifiés par `catalogue.test.ts`.
 */
const RACINE = new URL('../', import.meta.url).pathname;
const DOSSIERS = ['ui', 'etat', 'son'];

function sources(dossier: string): string[] {
  return readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
    const chemin = join(dossier, entree.name);
    if (entree.isDirectory()) return sources(chemin);
    return /\.tsx?$/.test(entree.name) && !/\.test\.tsx?$/.test(entree.name) ? [chemin] : [];
  });
}

const APPELS = [
  /<FormattedMessage\s+id=\{?(['"`])(.+?)\1/g,
  /formatMessage\(\s*\{\s*id:\s*(['"`])(.+?)\1/g,
];

/** Les identifiants de message écrits dans une source, littéraux ou gabarits (`${…}` laissé tel quel). */
function extraireLesIdentifiants(source: string): string[] {
  return APPELS.flatMap((appel) => [...source.matchAll(appel)].map((m) => m[2]!));
}

const fichiers = DOSSIERS.flatMap((dossier) => sources(join(RACINE, dossier)));
const identifiants = fichiers.flatMap((fichier) =>
  extraireLesIdentifiants(readFileSync(fichier, 'utf8')).map((id) => ({ id, fichier: fichier.slice(RACINE.length) })),
);
const cles = Object.keys(fr);

describe("Extraction des messages de l'interface", () => {
  it('relève les identifiants littéraux et construits', () => {
    expect(extraireLesIdentifiants(`<FormattedMessage id="album.titre" /> intl.formatMessage({ id: \`objet.\${o}\` })`)).toEqual([
      'album.titre',
      'objet.${o}',
    ]);
    expect(identifiants.length).toBeGreaterThan(150);
  });

  it('chaque identifiant littéral est au catalogue', () => {
    const manquants = identifiants.filter(({ id }) => !id.includes('${') && !(id in fr));

    expect(manquants).toEqual([]);
  });

  it('chaque identifiant construit correspond à au moins une clé du catalogue', () => {
    const motif = (id: string) => new RegExp(`^${id.split(/\$\{[^}]*\}/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+')}$`);
    const orphelins = identifiants.filter(({ id }) => id.includes('${') && !cles.some((cle) => motif(id).test(cle)));

    expect(orphelins).toEqual([]);
  });
});
