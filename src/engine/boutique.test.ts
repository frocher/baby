import { describe, expect, it } from 'vitest';
import { AchatImpossible, achatPossible, acheter, appliquerSoin, besoinParJournee, CONSOMMABLES, enVente, journeesRestantes, prix, refaireLePlein, consommablesARacheter, naitre, ouvrir, SoinImpossible, soinPossible, type EtatPartie, type MomentLocal } from './index';

const le = (jour: number, heure = 9): MomentLocal => ({ annee: 2026, mois: 12, jour, heure, minute: 0 });
const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

/** La Journée du 20 décembre, puis le Coucher et la Journée suivante. */
const lendemain = (etat: EtatPartie, jour = 21) => ouvrir(appliquerSoin(etat, 'coucher').etat, le(jour));

describe('Allocation', () => {
  it('le Parent reçoit 100 Sous à la première Journée', () => {
    expect(ouvrir(nouveauNe(), le(20)).sous).toBe(100);
  });

  it('puis 100 Sous à chaque nouvelle Journée, quels que soient les soins de la veille', () => {
    const premiere = ouvrir(nouveauNe(), le(20));

    expect(lendemain(premiere).sous).toBe(200);
    expect(lendemain(lendemain(premiere), 22).sous).toBe(300);
  });

  it('reprendre la même Journée ne verse rien de plus', () => {
    const premiere = ouvrir(nouveauNe(), le(20));

    expect(ouvrir(premiere, le(20, 22)).sous).toBe(100);
  });
});

describe('Consommables', () => {
  const avecStock = (stock: Partial<EtatPartie['stock']>): EtatPartie => {
    const etat = ouvrir(nouveauNe(), le(20));
    return { ...etat, stock: { ...etat.stock, ...stock } };
  };

  it.each([
    ['changer', 'couches'],
    ['nourrir', 'lait'],
    ['bain', 'toilette'],
  ] as const)('%s consomme une unité de %s', (soin, consommable) => {
    const etat = avecStock({ [consommable]: 3 });

    expect(appliquerSoin(etat, soin).etat.stock[consommable]).toBe(2);
  });

  it('Nourrir consomme l\'aliment choisi', () => {
    const etat = { ...avecStock({ legumes: 2 }), bebe: { ...nouveauNe().bebe, ageSemaines: 26 } };

    expect(appliquerSoin(etat, 'nourrir', { aliment: 'legumes' }).etat.stock).toMatchObject({ legumes: 1, lait: etat.stock.lait });
  });

  it('un Soin sans son consommable est grisé', () => {
    const etat = avecStock({ couches: 0, toilette: 0 });

    expect(soinPossible(etat, 'changer')).toBe(false);
    expect(soinPossible(etat, 'bain')).toBe(false);
    expect(() => appliquerSoin(etat, 'changer')).toThrow(SoinImpossible);
    expect(soinPossible(etat, 'calin')).toBe(true);
  });

  it('sans lait, Nourrir propose un aliment encore en stock dès 6 mois', () => {
    const etat = { ...avecStock({ lait: 0, fruits: 1 }), bebe: { ...nouveauNe().bebe, ageSemaines: 26 } };

    expect(soinPossible(etat, 'nourrir')).toBe(true);
    expect(soinPossible(etat, 'nourrir', { aliment: 'lait' })).toBe(false);
    expect(appliquerSoin(etat, 'nourrir').etat.stock.fruits).toBe(0);
  });
});

describe('Trousseau de naissance', () => {
  it('le premier Bébé reçoit quelques jours de couches et de lait, mais pas de produits de toilette', () => {
    const etat = nouveauNe();

    expect(journeesRestantes(etat, 'couches')).toBe(3);
    expect(journeesRestantes(etat, 'lait')).toBe(3);
    expect(etat.stock.toilette).toBe(0);
  });

  it('les Bébés suivants ne le reçoivent pas', () => {
    const etat = naitre({ prenom: 'Noé', sexe: 'garcon' }, 42, undefined, { trousseau: false });

    expect(etat.stock).toEqual({ couches: 0, lait: 0, legumes: 0, fruits: 0, feculents: 0, laitages: 0, toilette: 0, culottes: 0 });
  });
});

describe('Journées restantes', () => {
  const age = (etat: EtatPartie, ageSemaines: number): EtatPartie => ({ ...etat, bebe: { ...etat.bebe, ageSemaines } });
  const avec = (etat: EtatPartie, stock: Partial<EtatPartie['stock']>): EtatPartie => ({ ...etat, stock: { ...etat.stock, ...stock } });

  it('se comptent selon ce que le Bébé utilise par Journée à son âge', () => {
    const etat = avec(nouveauNe(), { lait: 13, couches: 6, toilette: 4 });

    // Avant 6 mois : 6 biberons, 6 couches et un Bain par Journée
    expect(journeesRestantes(etat, 'lait')).toBe(2);
    expect(journeesRestantes(etat, 'couches')).toBe(1);
    expect(journeesRestantes(etat, 'toilette')).toBe(4);
  });

  it('les aliments ne sont utiles qu\'à partir de 6 mois', () => {
    const etat = avec(nouveauNe(), { legumes: 4 });

    expect(journeesRestantes(etat, 'legumes')).toBeUndefined();
    expect(journeesRestantes(age(etat, 26), 'legumes')).toBe(4);
  });
});

describe('Acheter des consommables', () => {
  const aAge = (ageSemaines: number, sous = 1000): EtatPartie => {
    const etat = nouveauNe();
    return { ...etat, sous, bebe: { ...etat.bebe, ageSemaines } };
  };

  it('ils se vendent en lots, livrés tout de suite, sans consommer de temps', () => {
    const etat = aAge(0, 100);

    const apres = acheter(etat, 'couches');

    expect(apres.stock.couches).toBe(etat.stock.couches + 10);
    expect(apres.sous).toBe(50);
    expect(apres.journee).toBe(etat.journee);
  });

  it('les produits de toilette se vendent en flacons de 10 Bains', () => {
    expect(acheter(aAge(0), 'toilette').stock.toilette).toBe(10);
  });

  it('une Journée de consommables coûte environ 70 Sous au premier Stade', () => {
    const etat = aAge(0);
    const coutDUneJournee = CONSOMMABLES.filter((c) => enVente(etat, c)).reduce(
      (total, c) => total + (besoinParJournee(0, c) * prix(etat, c)) / (acheter(etat, c).stock[c] - etat.stock[c]),
      0,
    );

    expect(coutDUneJournee).toBeGreaterThanOrEqual(60);
    expect(coutDUneJournee).toBeLessThanOrEqual(80);
  });

  it('les prix montent d\'environ 25 % par Stade', () => {
    expect([0, 26, 52, 78].map((age) => prix(aAge(age), 'couches'))).toEqual([50, 63, 78, 98]);
  });

  it('les aliments arrivent dans la Boutique à 6 mois', () => {
    expect(achatPossible(aAge(0), 'legumes')).toBe(false);
    expect(acheter(aAge(26), 'legumes').stock.legumes).toBe(5);
  });

  it('sans assez de Sous, l\'achat est impossible', () => {
    const etat = aAge(0, 49);

    expect(achatPossible(etat, 'couches')).toBe(false);
    expect(() => acheter(etat, 'couches')).toThrow(AchatImpossible);
  });
});

describe('Refaire le plein', () => {
  const vide = (ageSemaines: number, sous: number): EtatPartie => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42, undefined, { trousseau: false });
    return { ...etat, sous, bebe: { ...etat.bebe, ageSemaines } };
  };

  it('achète de quoi tenir environ 5 Journées de chaque consommable utile au Stade', () => {
    const apres = refaireLePlein(vide(0, 10_000));

    expect(journeesRestantes(apres, 'couches')).toBe(5); // 30 couches : 3 lots
    expect(journeesRestantes(apres, 'lait')).toBe(5); // 30 biberons : 5 lots
    expect(journeesRestantes(apres, 'toilette')).toBe(10); // un flacon
    expect(apres.stock.legumes).toBe(0);
    expect(apres.sous).toBe(10_000 - 3 * 50 - 5 * 36 - 80);
  });

  it('dès 6 mois, il compte aussi les aliments', () => {
    const apres = refaireLePlein(vide(26, 10_000));

    for (const aliment of ['legumes', 'fruits', 'feculents', 'laitages'] as const) {
      expect(journeesRestantes(apres, aliment)).toBeGreaterThanOrEqual(5);
    }
  });

  it('ne rachète pas ce qui suffit déjà', () => {
    const plein = refaireLePlein(vide(0, 10_000));

    expect(refaireLePlein(plein)).toEqual(plein);
  });

  it('avec peu de Sous, il achète ce qu\'il peut, un lot de chaque à tour de rôle', () => {
    const apres = refaireLePlein(vide(0, 100));

    expect(apres.stock).toMatchObject({ couches: 10, lait: 6, toilette: 0 });
    expect(apres.sous).toBe(14);
  });
});

describe('Rappel de Mamie', () => {
  it('Mamie rappelle les consommables utiles dont il reste moins de 2 Journées', () => {
    const etat = nouveauNe();
    const avec = (stock: Partial<EtatPartie['stock']>) => ({ ...etat, stock: { ...etat.stock, ...stock } });

    expect(consommablesARacheter(avec({ couches: 12, lait: 12, toilette: 2 }))).toEqual([]);
    expect(consommablesARacheter(avec({ couches: 11, lait: 12, toilette: 1 }))).toEqual(['couches', 'toilette']);
  });
});

describe('Colis de Mamie', () => {
  const VIDE = { couches: 0, lait: 0, legumes: 0, fruits: 0, feculents: 0, laitages: 0, toilette: 0, culottes: 0 };
  /** Couché le 20 décembre, à l'âge et avec le stock et les Sous donnés, juste avant la Journée suivante. */
  const veille = (ageSemaines: number, stock: Partial<EtatPartie['stock']>, sous = 0): EtatPartie => {
    const etat = appliquerSoin(ouvrir(nouveauNe(), le(20)), 'coucher').etat;
    return { ...etat, sous, stock: { ...VIDE, ...stock }, bebe: { ...etat.bebe, ageSemaines } };
  };

  it('si un consommable essentiel manque et que les Sous ne suffisent pas, Mamie dépose un colis avec sa Case', () => {
    // À 6 mois (le lendemain), il manque des couches et les 4 aliments : 100 Sous n'y suffisent pas.
    const apres = ouvrir(veille(24, { lait: 30 }), le(21));

    for (const aliment of ['couches', 'legumes', 'fruits', 'feculents', 'laitages'] as const) {
      expect(journeesRestantes(apres, aliment)).toBeGreaterThanOrEqual(1);
    }
    expect(apres.sous).toBe(100);
    expect(apres.journee.journal).toHaveLength(1);
    expect(apres.journee.journal[0]).toMatchObject({ minute: 8 * 60, speciale: 'colisDeMamie' });
    expect(apres.journee.journal[0]?.soin).toBeUndefined();
    // À 6 mois, le Bébé babille encore.
    expect(apres.journee.journal[0]?.bulle).toMatch(/^case\.colisDeMamie\.babillage\.bulle\./);
  });

  it('la bulle du colis suit le langage du Bébé : des mots à 30 mois, avant « Première phrase »', () => {
    const apres = ouvrir(veille(130, { lait: 0 }), le(21));

    expect(apres.journee.journal[0]).toMatchObject({ speciale: 'colisDeMamie' });
    expect(apres.journee.journal[0]?.bulle).toMatch(/^case\.colisDeMamie\.mots\.bulle\./);
  });

  it('pas de colis si l\'Allocation permet de racheter ce qui manque', () => {
    const apres = ouvrir(veille(0, { couches: 0, lait: 30 }), le(21));

    expect(apres.journee.journal).toEqual([]);
    expect(apres.stock.couches).toBe(0);
  });

  it('pas de colis pour un consommable qui n\'est pas essentiel', () => {
    const apres = ouvrir(veille(0, { couches: 30, lait: 30, toilette: 0 }), le(21));

    expect(apres.journee.journal).toEqual([]);
  });

  it('la Case du colis ne compte pas comme un soin du soir', () => {
    const matin = ouvrir(veille(24, { lait: 30 }), le(21));
    expect(matin.journee.journal).toHaveLength(1);
    const soir = { ...matin, journee: { ...matin.journee, minute: 19 * 60 } };

    expect(appliquerSoin(soir, 'coucher').etat.journee.coucher).toBe('bacle');
  });
});
