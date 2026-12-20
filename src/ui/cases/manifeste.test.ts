import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fr from '../../i18n/fr.json';
import { fichiersDeLaScene, formatDeLaScene, MANIFESTE } from './manifeste';

const PUBLIC = join(import.meta.dirname, '../../../public');

describe('Manifeste des scènes', () => {
  it('relie chaque scène à une image en couleur et à ses 4 masques, tous en WebP et présents', () => {
    const scenes = Object.entries(MANIFESTE);
    expect(scenes.length).toBeGreaterThan(0);
    for (const [cle, fichiers] of scenes) {
      const chemins = [fichiers.scene, fichiers.masques.peau, fichiers.masques.cheveux, fichiers.masques.tenue, fichiers.masques.yeux];
      expect(new Set(chemins).size, cle).toBe(5);
      for (const chemin of chemins) {
        expect(chemin, cle).toMatch(/\.webp$/);
        expect(existsSync(join(PUBLIC, chemin)), chemin).toBe(true);
      }
    }
  });

  it('décrit chaque scène pour les lecteurs d\'écran', () => {
    for (const fichiers of Object.values(MANIFESTE)) {
      expect(fr, fichiers.description).toHaveProperty([fichiers.description]);
    }
  });

  it('fournit la scène Nourrir du Stade 0-6 (fixture du prototype)', () => {
    expect(fichiersDeLaScene('nourrir.0-6')?.scene).toBe('scenes/nourrir.0-6/scene.webp');
  });

  it('ne trouve rien pour une scène pas encore produite : la Case passe au filet de sécurité', () => {
    expect(fichiersDeLaScene('calin.0-6')).toBeUndefined();
    expect(fichiersDeLaScene(undefined)).toBeUndefined();
  });
});

describe('Format des scènes', () => {
  it.each([
    ['nourrir.0-6', 'carre'],
    ['coucher.18-36.grognon', 'carre'],
    ['balade.hiver.6-12', 'carre'],
    ['evenement.chute.12-18', 'portrait'],
    ['naissance', 'paysage'],
    ['trousseau', 'paysage'],
    ['rentree', 'paysage'],
    ['premiereFois.premiersPas', 'paysage'],
    ['colisDeMamie.couches', 'paysage'],
    ['anniversaire.1', 'paysage'],
  ])('%s est %s', (cle, format) => {
    expect(formatDeLaScene(cle)).toBe(format);
  });
});
