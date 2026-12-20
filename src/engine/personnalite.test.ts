import { describe, expect, it } from 'vitest';
import { appliquerSoin, clesDeTexteDesCases, DOMAINES, naitre, type EtatPartie, type Personnalite, type SoinId } from './index';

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

describe('Indices de Personnalité dans les bulles', () => {
  /** Les bulles de la Case d'un Soin, sur de nombreux états du hasard. */
  function bulles(etat: EtatPartie, soin: SoinId, fois = 400): string[] {
    return Array.from({ length: fois }, (_, hasard) => appliquerSoin({ ...etat, hasard }, soin).cases[0]!.bulle);
  }
  /** La clé sans son palier de langage : `case.nourrir.0-6.enthousiaste.alimentation` → `case.nourrir.enthousiaste.alimentation`. */
  const sansPalier = (cle: string) => cle.replace(/^(case\.\w+)\.(0-6|6-12|12-18|18-36|phrases)\./, '$1.');
  const part = (liste: string[], cle: string) => liste.filter((bulle) => sansPalier(bulle) === cle).length / liste.length;
  const aLAge = (etat: EtatPartie, ageSemaines: number): EtatPartie => ({ ...etat, bebe: { ...etat.bebe, ageSemaines } });

  it('un Soin du Domaine favorisé fait parfois une bulle enthousiaste, jamais boudeuse', () => {
    const gourmand = avecPersonnalite(bebe(), { favorise: 'alimentation', freine: 'langage' });
    const liste = bulles(gourmand, 'nourrir');

    expect(part(liste, 'case.nourrir.enthousiaste.alimentation')).toBeGreaterThan(0.1);
    expect(liste.filter((bulle) => bulle.includes('boudeuse'))).toEqual([]);
  });

  it('un Soin du Domaine freiné fait parfois une bulle boudeuse, jamais enthousiaste', () => {
    const difficile = avecPersonnalite(bebe(), { favorise: 'motricite', freine: 'alimentation' });
    const liste = bulles(difficile, 'nourrir');

    expect(part(liste, 'case.nourrir.boudeuse.alimentation')).toBeGreaterThan(0.1);
    expect(liste.filter((bulle) => bulle.includes('enthousiaste'))).toEqual([]);
  });

  it('un Soin sans lien avec la Personnalité garde ses bulles ordinaires', () => {
    const etat = avecPersonnalite(bebe(), { favorise: 'motricite', freine: 'langage' });

    expect(bulles(etat, 'nourrir').every((bulle) => /^case\.nourrir\.0-6\.bulle\.\d$/.test(bulle))).toBe(true);
  });

  it('les indices deviennent plus nets avec l\'âge', () => {
    const gourmand = avecPersonnalite(bebe(), { favorise: 'alimentation', freine: 'langage' });
    const cle = 'case.nourrir.enthousiaste.alimentation';

    const nouveauNe = part(bulles(aLAge(gourmand, 0), 'nourrir'), cle);
    const grand = part(bulles(aLAge(gourmand, 120), 'nourrir'), cle);

    expect(grand).toBeGreaterThan(nouveauNe + 0.1);
  });

  it('un Soin lié aux deux Domaines peut trahir l\'un ou l\'autre', () => {
    const etat = avecPersonnalite(aLAge(bebe(), 120), { favorise: 'motricite', freine: 'curiosite' });
    const liste = bulles(etat, 'jouer');

    expect(part(liste, 'case.jouer.enthousiaste.motricite')).toBeGreaterThan(0.1);
    expect(part(liste, 'case.jouer.boudeuse.curiosite')).toBeGreaterThan(0.1);
  });

  it('le catalogue connaît une bulle enthousiaste et une boudeuse par Soin, palier de langage et Domaine lié', () => {
    const cles = clesDeTexteDesCases();

    for (const palier of ['0-6', '6-12', '12-18', '18-36', 'phrases']) {
      expect(cles).toContain(`case.nourrir.${palier}.enthousiaste.alimentation`);
      expect(cles).toContain(`case.jouer.${palier}.boudeuse.curiosite`);
      expect(cles).toContain(`case.bain.${palier}.enthousiaste.motricite`);
      expect(cles).not.toContain(`case.nourrir.${palier}.boudeuse.langage`);
    }
    expect(cles).not.toContain('case.pot.0-6.enthousiaste.hygiene');
  });

  it('« doudou perdu » garde sa bulle : un mauvais doudou fait toujours bouder, quelle que soit la Personnalité', () => {
    const etat = avecPersonnalite(aLAge(bebe(), 120), { favorise: 'langage', freine: 'motricite' });
    const doudouPerdu: EtatPartie = {
      ...etat,
      objets: [...etat.objets, 'doudouOurs'],
      doudouPrefere: 'doudouOurs',
      journee: { ...etat.journee, imprevu: { id: 'doudouPerdu', immediat: true } },
    };
    const liste = Array.from({ length: 100 }, (_, hasard) => appliquerSoin({ ...doudouPerdu, hasard }, 'calin', { doudou: 'doudouLapin' }).cases[0]!.bulle);

    expect(liste.every((bulle) => bulle.startsWith('case.doudouPerdu.boude.'))).toBe(true);
  });
});
