import { describe, expect, it } from 'vitest';
import {
  appliquerSoin,
  bienEtre,
  epanouissementTotal,
  naitre,
  SOINS_DISPONIBLES,
  type EtatPartie,
  type Jauges,
  type OptionsDeSoin,
  type SoinId,
} from './index';

const nouveauNe = (): EtatPartie => ({ ...naitre({ prenom: 'Lou', sexe: 'fille' }, 42), deblocages: ['pot'] });
const avecJauges = (jauges: Partial<Jauges>, etat = nouveauNe()): EtatPartie => ({
  ...etat,
  jauges: { ...etat.jauges, ...jauges },
});
const partout = (valeur: number): Jauges => ({ energie: valeur, satiete: valeur, proprete: valeur, amusement: valeur });
/** Épanouissement total gagné par un Soin. */
const gain = (etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin) =>
  epanouissementTotal(appliquerSoin(etat, soin, options).etat.epanouissement) - epanouissementTotal(etat.epanouissement);

describe('Bien-être', () => {
  it('est la moyenne des 4 Jauges', () => {
    expect(bienEtre({ energie: 100, satiete: 50, proprete: 30, amusement: 0 })).toBe(45);
  });
});

describe('Épanouissement', () => {
  it('commence à zéro dans les 5 Domaines', () => {
    expect(nouveauNe().epanouissement).toEqual({
      alimentation: 0,
      hygiene: 0,
      curiosite: 0,
      langage: 0,
      motricite: 0,
    });
  });

  it('a pour total la somme des 5 Domaines', () => {
    expect(epanouissementTotal({ alimentation: 1, hygiene: 2, curiosite: 3, langage: 4, motricite: 5 })).toBe(15);
  });

  it.each(SOINS_DISPONIBLES)('%s fait monter un ou deux Domaines', (soin) => {
    const avant = nouveauNe();
    const apres = appliquerSoin(avant, soin).etat.epanouissement;

    const montes = Object.entries(apres).filter(([domaine, valeur]) => valeur > avant.epanouissement[domaine as keyof typeof apres]);
    expect(montes.length).toBeGreaterThanOrEqual(1);
    expect(montes.length).toBeLessThanOrEqual(2);
  });

  it('Nourrir fait monter l\'alimentation, Changer l\'hygiène', () => {
    expect(appliquerSoin(nouveauNe(), 'nourrir').etat.epanouissement.alimentation).toBeGreaterThan(0);
    expect(appliquerSoin(nouveauNe(), 'changer').etat.epanouissement.hygiene).toBeGreaterThan(0);
  });

  it('est multiplié par le Bien-être', () => {
    const heureux = gain(avecJauges(partout(90)), 'calin');
    const moyen = gain(avecJauges(partout(60)), 'calin');
    const morose = gain(avecJauges(partout(30)), 'calin');

    expect(heureux).toBeGreaterThan(moyen);
    expect(moyen).toBeGreaterThan(morose);
    expect(morose).toBeGreaterThan(0);
  });

  it('une Jauge à 0 % freine fortement l\'Épanouissement, sans rien retirer', () => {
    const bas = gain(avecJauges({ ...partout(70), proprete: 10 }), 'calin');
    const vide = gain(avecJauges({ ...partout(70), proprete: 0 }), 'calin');

    expect(vide).toBeGreaterThan(0);
    expect(vide).toBeLessThanOrEqual(bas / 2);
  });

  it('un Domaine très développé progresse plus lentement', () => {
    const debutant = nouveauNe();
    const avance: EtatPartie = { ...debutant, epanouissement: { ...debutant.epanouissement, alimentation: 2000 } };

    expect(gain(avance, 'nourrir')).toBeLessThan(gain(debutant, 'nourrir') * 0.75);
  });

  it('jouer plus longtemps fait gagner plus, mais moins que proportionnellement', () => {
    const courte = gain(nouveauNe(), 'jouer', { duree: 15 });
    const longue = gain(nouveauNe(), 'jouer', { duree: 60 });

    expect(longue).toBeGreaterThan(courte);
    expect(longue).toBeLessThan(courte * 4);
  });
});

describe('Lassitude', () => {
  /** Tolérance des calculs en virgule flottante. */
  const ARRONDI = 1e-9;
  /** Gain d'un Soin après une suite de Soins, comparé au même Soin avec un objet tout neuf. */
  const apres = (soins: [SoinId, OptionsDeSoin][]) =>
    soins.reduce((etat, [soin, options]) => appliquerSoin(etat, soin, options).etat, avecJauges(partout(80)));

  it('la 3ᵉ utilisation du même jouet dans la Journée rapporte au plus la moitié du gain', () => {
    const etat = apres([
      ['jouer', { objet: 'cubes' }],
      ['jouer', { objet: 'cubes' }],
    ]);

    expect(gain(etat, 'jouer', { objet: 'cubes' })).toBeLessThanOrEqual(gain(etat, 'jouer', { objet: 'hochet' }) / 2 + ARRONDI);
  });

  it('la 2ᵉ utilisation rapporte encore le plein gain', () => {
    const etat = apres([['jouer', { objet: 'cubes' }]]);

    expect(gain(etat, 'jouer', { objet: 'cubes' })).toBeCloseTo(gain(etat, 'jouer', { objet: 'hochet' }));
  });

  it('vaut aussi pour les livres', () => {
    const etat = apres([
      ['histoire', { objet: 'imagier' }],
      ['histoire', { objet: 'imagier' }],
    ]);

    expect(gain(etat, 'histoire', { objet: 'imagier' })).toBeLessThanOrEqual(
      gain(etat, 'histoire', { objet: 'comptines' }) / 2 + ARRONDI,
    );
  });

  it('ne touche pas les Soins sans jouet ni livre', () => {
    const etat = apres([
      ['calin', {}],
      ['calin', {}],
    ]);
    const temoin = avecJauges(etat.jauges, { ...nouveauNe(), epanouissement: etat.epanouissement });

    expect(gain(etat, 'calin')).toBeCloseTo(gain(temoin, 'calin'));
  });
});
