import { describe, expect, it } from 'vitest';
import { appliquerSoin, DOMAINES, naitre, type EtatPartie, type Personnalite } from './index';

function bebe(graine = 42): EtatPartie {
  return naitre({ prenom: 'Lou', sexe: 'fille' }, graine);
}

function avecPersonnalite(etat: EtatPartie, personnalite: Personnalite): EtatPartie {
  return { ...etat, personnalite };
}

describe('Personnalité', () => {
  it('est tirée à la Naissance : un Domaine favorisé et un autre freiné', () => {
    const { personnalite } = bebe();

    expect(DOMAINES).toContain(personnalite.favorise);
    expect(DOMAINES).toContain(personnalite.freine);
    expect(personnalite.favorise).not.toBe(personnalite.freine);
  });

  it('change d\'un Bébé à l\'autre, et la même graine donne la même', () => {
    const personnalites = new Set(Array.from({ length: 40 }, (_, i) => JSON.stringify(bebe(i).personnalite)));

    expect(personnalites.size).toBeGreaterThan(10);
    expect(bebe(7).personnalite).toEqual(bebe(7).personnalite);
  });

  it('fait gagner davantage dans le Domaine favorisé', () => {
    const neutre = avecPersonnalite(bebe(), { favorise: 'motricite', freine: 'langage' });
    const gourmand = avecPersonnalite(bebe(), { favorise: 'alimentation', freine: 'langage' });

    const sans = appliquerSoin(neutre, 'nourrir').etat.epanouissement;
    const avec = appliquerSoin(gourmand, 'nourrir').etat.epanouissement;

    expect(avec.alimentation).toBeGreaterThan(sans.alimentation);
  });

  it('fait gagner moins dans le Domaine freiné, sans toucher aux autres', () => {
    const neutre = avecPersonnalite(bebe(), { favorise: 'motricite', freine: 'langage' });
    const difficile = avecPersonnalite(bebe(), { favorise: 'motricite', freine: 'alimentation' });

    const sans = appliquerSoin(neutre, 'nourrir').etat.epanouissement;
    const avec = appliquerSoin(difficile, 'nourrir').etat.epanouissement;

    expect(avec.alimentation).toBeLessThan(sans.alimentation);
    expect(avec.hygiene).toBe(sans.hygiene);
  });
});
