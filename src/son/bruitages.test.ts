import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BRUITAGES, CREDITS_SONORES } from './bruitages';

const DOSSIER_PUBLIC = new URL('../../public/', import.meta.url);
const fichiersLivres = readdirSync(new URL('sons/', DOSSIER_PUBLIC)).filter((f) => !f.startsWith('.'));

describe('les Bruitages', () => {
  it('sont une quinzaine', () => {
    const nombre = Object.keys(BRUITAGES).length;
    expect(nombre).toBeGreaterThanOrEqual(13);
    expect(nombre).toBeLessThanOrEqual(18);
  });

  it('couvrent les moments prévus par la spec', () => {
    for (const id of ['case-pose', 'page-tourne', 'achat', 'premiere-fois', 'paquet-cadeau']) {
      expect(BRUITAGES).toHaveProperty(id);
    }
  });

  it('correspondent exactement aux fichiers livrés dans public/sons', () => {
    const references = Object.values(BRUITAGES).map((b) => b.fichier);
    expect(references.map((f) => f.replace(/^sons\//, '')).sort()).toEqual([...fichiersLivres].sort());
  });

  it('ne contiennent aucun cri ni pleur de bébé', () => {
    for (const [id, b] of Object.entries(BRUITAGES)) {
      expect(`${id} ${b.original}`).not.toMatch(/cri|pleur|cry|baby|bebe|scream|wail/i);
    }
  });
});

describe('les crédits sonores', () => {
  it('donnent pour chaque Bruitage une source CC0 avec son adresse', () => {
    for (const b of Object.values(BRUITAGES)) {
      const source = CREDITS_SONORES.find((c) => c.id === b.source);
      expect(source, b.fichier).toBeDefined();
      expect(source?.licence).toBe('cc0');
      expect(source?.url).toMatch(/^https:\/\//);
    }
  });

  it('citent la berceuse', () => {
    expect(CREDITS_SONORES.some((c) => c.id === 'berceuse')).toBe(true);
  });
});
