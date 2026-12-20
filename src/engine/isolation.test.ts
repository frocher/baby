import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DOSSIER_MOTEUR = import.meta.dirname;

describe('Isolation du moteur', () => {
  it("n'importe que ses propres modules : ni React, ni bibliothèque d'interface", () => {
    const importsExternes = readdirSync(DOSSIER_MOTEUR)
      .filter((fichier) => fichier.endsWith('.ts') && !fichier.endsWith('.test.ts'))
      .flatMap((fichier) =>
        [...readFileSync(join(DOSSIER_MOTEUR, fichier), 'utf8').matchAll(/\b(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)]
          .map(([, module]) => module ?? '')
          .filter((module) => !module.startsWith('./'))
          .map((module) => `${fichier} → ${module}`),
      );

    expect(importsExternes).toEqual([]);
  });
});
