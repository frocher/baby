import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import fr from '../../i18n/fr.json';
import { clesDesScenes, type Stade } from '../../engine';
import { fichiersDeLaScene, formatDeLaScene, MANIFESTE } from './manifeste';

const PUBLIC = join(import.meta.dirname, '../../../public');

/** Les clés de scène qui portent ce Stade (les Premières fois et les Cases spéciales n'en portent pas). */
function clesDuStade(stade: Stade): string[] {
  return clesDesScenes().filter((cle) => cle.split('.').includes(stade));
}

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

  it('fournit toutes les scènes du Stade 0-6, Cases spéciales et d\'accueil comprises', () => {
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
    const duStade = clesDuStade('0-6');

    expect(duStade.length).toBeGreaterThan(25);
    expect([...duStade, ...SPECIALES_DU_STADE].filter((cle) => !fichiersDeLaScene(cle))).toEqual([]);
  });

  it('connaît les 32 scènes du Stade 6-12 à produire', () => {
    expect(clesDuStade('6-12')).toHaveLength(32);
  });

  it('fournit toutes les scènes du Stade 6-12, Premières fois et Colis de Mamie compris', () => {
    const PREMIERES_FOIS_DU_STADE = ['premiereDent', 'premierBabillage', 'seTientAssis', 'quatrePattes', 'premierMot'].map(
      (id) => `premiereFois.${id}`,
    );

    expect([...clesDuStade('6-12'), ...PREMIERES_FOIS_DU_STADE].filter((cle) => !fichiersDeLaScene(cle))).toEqual([]);
  });

  it('connaît les 34 scènes du Stade 12-18 à produire', () => {
    expect(clesDuStade('12-18')).toHaveLength(34);
  });

  // En cours de production (#43) : `fails` devient rouge dès que tout est publié ; repasser alors à `it`.
  it.fails('fournit toutes les scènes du Stade 12-18, Premières fois et premier anniversaire compris', () => {
    const SPECIALES_DU_STADE = ['premiereFois.premiersPas', 'premiereFois.premierBisou', 'premiereFois.mangeSeul', 'anniversaire.1'];

    expect([...clesDuStade('12-18'), ...SPECIALES_DU_STADE].filter((cle) => !fichiersDeLaScene(cle))).toEqual([]);
  });

  it('ne trouve rien pour une scène qui n\'est pas au manifeste : la Case passe au filet de sécurité', () => {
    expect(fichiersDeLaScene('calin.inconnu')).toBeUndefined();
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
