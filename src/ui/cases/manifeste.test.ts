import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fr from '../../i18n/fr.json';
import { clesDesScenes } from '../../engine';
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

  it('fournit toutes les scènes du Stade 0-6, Cases spéciales et d\'accueil comprises, sauf le Grand Jour à régénérer', () => {
    const SPECIALES_DU_STADE = [
      'naissance',
      'trousseau',
      'accueil',
      'grandJour',
      'finDuPremierCoucher',
      'premiereFois.premierSourire',
      'premiereFois.premierRire',
      'premiereFois.attrapeUnObjet',
      'colisDeMamie.0-6',
    ];
    const duStade = clesDesScenes().filter((cle) => /\.0-6(\.|$)/.test(cle));

    expect(duStade.length).toBeGreaterThan(25);
    // grandJour reste à régénérer : le modèle y a dessiné le Bébé, alors que la scène précède sa naissance
    expect([...duStade, ...SPECIALES_DU_STADE].filter((cle) => !fichiersDeLaScene(cle))).toEqual(['grandJour']);
  });

  it('ne trouve rien pour une scène pas encore produite : la Case passe au filet de sécurité', () => {
    expect(fichiersDeLaScene('calin.6-12')).toBeUndefined();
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
