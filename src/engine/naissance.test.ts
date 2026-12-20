import { describe, expect, it } from 'vitest';
import { appliquerSoin, CHEVEUX, naitre, PEAUX, proposerPrenom, surprendre, YEUX, type ChoixDeNaissance } from './index';

const lou: ChoixDeNaissance = {
  prenom: 'Lou',
  sexe: 'fille',
  apparence: { peau: 'mate', cheveux: 'roux', yeux: 'vert' },
};

describe('Naissance complète', () => {
  it('fige l\'apparence choisie par le Parent', () => {
    const etat = naitre(lou, 42, '2026-12-20');

    expect(etat.naissance.apparence).toEqual({ peau: 'mate', cheveux: 'roux', yeux: 'vert' });
  });

  it('laisse une Case de naissance (date réelle, premier cri) hors de la Planche', () => {
    const etat = naitre(lou, 42, '2026-12-20');

    expect(etat.naissance.date).toBe('2026-12-20');
    expect(etat.naissance.cri).toMatch(/^naissance\.cri\.\d+$/);
    expect(etat.journee.journal).toEqual([]);
  });

  it('donne une apparence par défaut quand le Parent ne la choisit pas', () => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

    expect(etat.naissance.apparence).toEqual({ peau: 'claire', cheveux: 'chatain', yeux: 'marron' });
  });

  it('fille ou garçon ne change rien aux règles ni aux tirages', () => {
    const fille = naitre(lou, 7, '2026-12-20');
    const garcon = naitre({ ...lou, prenom: 'Lou', sexe: 'garcon' }, 7, '2026-12-20');

    const soigner = (etat: typeof fille) =>
      (['nourrir', 'changer', 'calin', 'coucher'] as const).reduce((e, soin) => appliquerSoin(e, soin).etat, etat);
    const { bebe: bebeFille, ...resteFille } = soigner(fille);
    const { bebe: bebeGarcon, ...resteGarcon } = soigner(garcon);

    expect(resteGarcon).toEqual(resteFille);
    expect({ ...bebeGarcon, sexe: 'fille' }).toEqual(bebeFille);
  });

  it('prénom, sexe et apparence ne changent plus après les Soins', () => {
    const etat = naitre(lou, 42, '2026-12-20');

    const apres = appliquerSoin(appliquerSoin(etat, 'nourrir').etat, 'coucher').etat;

    expect(apres.bebe).toEqual(etat.bebe);
    expect(apres.naissance).toEqual(etat.naissance);
  });
});

describe('Dé à prénoms et « Surprends-moi »', () => {
  it('le dé propose un prénom, toujours le même pour une même graine', () => {
    expect(proposerPrenom(3)).toMatch(/^\p{Lu}/u);
    expect(proposerPrenom(3)).toBe(proposerPrenom(3));
  });

  it('le dé ne repropose jamais le prénom déjà écrit', () => {
    for (let graine = 0; graine < 200; graine++) {
      const prenom = proposerPrenom(graine);
      expect(proposerPrenom(graine, prenom)).not.toBe(prenom);
    }
  });

  it('« Surprends-moi » tire prénom, sexe et apparence parmi tous les choix', () => {
    const tirages = Array.from({ length: 300 }, (_, graine) => surprendre(graine));

    expect(new Set(tirages.map((c) => c.sexe))).toEqual(new Set(['fille', 'garcon']));
    expect(new Set(tirages.map((c) => c.apparence.peau))).toEqual(new Set(PEAUX));
    expect(new Set(tirages.map((c) => c.apparence.cheveux))).toEqual(new Set(CHEVEUX));
    expect(new Set(tirages.map((c) => c.apparence.yeux))).toEqual(new Set(YEUX));
    expect(new Set(tirages.map((c) => c.prenom)).size).toBeGreaterThan(10);
    expect(surprendre(5)).toEqual(surprendre(5));
  });

  it('« Surprends-moi » pioche aussi dans les Coloris de cheveux reçus en Cadeau', () => {
    const offerts = [...CHEVEUX, 'cuivre'] as const;
    const tirages = Array.from({ length: 300 }, (_, graine) => surprendre(graine, offerts));

    expect(new Set(tirages.map((c) => c.apparence.cheveux))).toEqual(new Set(offerts));
  });
});
