import { describe, expect, it } from 'vitest';
import { ageDuBebe, courbeDeCroissance, stadeDuBebe, tailleDuBebe } from './index';

describe('Âge du Bébé', () => {
  it.each([
    [0, { mois: 0, semaines: 0 }],
    [2, { mois: 0, semaines: 2 }],
    [18, { mois: 4, semaines: 0 }],
    [20, { mois: 4, semaines: 2 }],
    [26, { mois: 6, semaines: 0 }],
    [156, { mois: 36, semaines: 0 }],
  ])('%i semaines se disent %o', (ageSemaines, attendu) => {
    expect(ageDuBebe(ageSemaines)).toEqual(attendu);
  });

  it.each([
    [0, '0-6'],
    [24, '0-6'],
    [26, '6-12'],
    [50, '6-12'],
    [52, '12-18'],
    [78, '18-36'],
    [154, '18-36'],
  ])('à %i semaines, le Bébé est au Stade %s', (ageSemaines, stade) => {
    expect(stadeDuBebe(ageSemaines)).toBe(stade);
  });
});

describe('Courbe de croissance', () => {
  it.each([
    [0, 50],
    [39, 71],
    [52, 75],
    [156, 96],
    [170, 96],
  ])('à %i semaines, le Bébé mesure %i cm', (ageSemaines, taille) => {
    expect(tailleDuBebe(ageSemaines)).toBe(taille);
  });

  it('a un point par Journée vécue, de la naissance à aujourd\'hui', () => {
    expect(courbeDeCroissance(6)).toEqual([
      { ageSemaines: 0, taille: tailleDuBebe(0) },
      { ageSemaines: 2, taille: tailleDuBebe(2) },
      { ageSemaines: 4, taille: tailleDuBebe(4) },
      { ageSemaines: 6, taille: tailleDuBebe(6) },
    ]);
  });
});
