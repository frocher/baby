import { describe, expect, it } from 'vitest';
import {
  appliquerSoin,
  choixDuSoin,
  dureeDuSoin,
  estDebloque,
  naitre,
  premiereFoisEnAvance,
  soinPossible,
  type EtatPartie,
} from './index';

const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

/** Un Bébé de cet âge, très épanoui dans tous les Domaines (tous les seuils sont franchis). */
function bebeEpanoui(ageSemaines: number, etat: EtatPartie = nouveauNe()): EtatPartie {
  return {
    ...etat,
    bebe: { ...etat.bebe, ageSemaines },
    epanouissement: { alimentation: 5000, hygiene: 5000, curiosite: 5000, langage: 5000, motricite: 5000 },
  };
}

describe('Premières fois', () => {
  it('le premier sourire arrive dès 1 mois, sa Case juste après le Soin qui l\'a déclenché', () => {
    const { etat, cases } = appliquerSoin(bebeEpanoui(6), 'calin');

    expect(cases.map((c) => c.soin ?? c.premiereFois)).toEqual(['calin', 'premierSourire']);
    expect(etat.journee.journal.at(-1)?.premiereFois).toBe('premierSourire');
    expect(etat.premieresFois.map((p) => [p.id, p.ageSemaines])).toEqual([['premierSourire', 6]]);
  });

  it('n\'arrive pas avant l\'âge minimum, quel que soit l\'Épanouissement', () => {
    const { cases, etat } = appliquerSoin(bebeEpanoui(4), 'calin');

    expect(cases).toHaveLength(1);
    expect(etat.premieresFois).toEqual([]);
  });

  it('attend que le seuil soit franchi', () => {
    const tout = { ...nouveauNe(), bebe: { ...nouveauNe().bebe, ageSemaines: 6 } };
    const sansSourire = appliquerSoin(tout, 'calin');
    expect(sansSourire.etat.premieresFois).toEqual([]);

    const { etat } = appliquerSoin(bebeEpanoui(6, sansSourire.etat), 'calin');
    expect(etat.premieresFois.map((p) => p.id)).toEqual(['premierSourire']);
  });

  it('n\'est jamais ratée, seulement retardée : passé l\'âge minimum, son seuil s\'efface peu à peu', () => {
    // Premier sourire (dès 1 mois) : un Bébé à peine épanoui l'attend encore à 2 mois, plus à 6 mois.
    const peuEpanoui = (ageSemaines: number) => ({ ...nouveauNe(), bebe: { ...nouveauNe().bebe, ageSemaines } });

    expect(appliquerSoin(peuEpanoui(8), 'calin').etat.premieresFois).toEqual([]);
    expect(appliquerSoin(peuEpanoui(26), 'calin').etat.premieresFois.map((p) => p.id)).toEqual(['premierSourire']);
  });

  it('n\'arrive qu\'une fois', () => {
    const apres = appliquerSoin(bebeEpanoui(6), 'calin').etat;
    const { cases, etat } = appliquerSoin(apres, 'calin');

    expect(cases).toHaveLength(1);
    expect(etat.premieresFois).toHaveLength(1);
  });

  it('une seule par Soin : les suivantes arrivent aux Soins d\'après, dans l\'ordre de la table', () => {
    let etat = bebeEpanoui(26);
    const arrivees: (string | undefined)[] = [];
    for (let i = 0; i < 7; i++) {
      const resultat = appliquerSoin(etat, 'calin');
      arrivees.push(resultat.cases[1]?.premiereFois);
      etat = resultat.etat;
    }

    expect(arrivees).toEqual([
      'premierSourire',
      'premierRire',
      'attrapeUnObjet',
      'premiereDent',
      'premierBabillage',
      'seTientAssis',
      undefined,
    ]);
  });

  it('verse une prime de Sous', () => {
    const avant = bebeEpanoui(6);
    const { etat } = appliquerSoin(avant, 'calin');

    expect(etat.sous).toBeGreaterThan(avant.sous);
  });

  it('se pose avant la Case du Coucher forcé de 20 h', () => {
    const tard = bebeEpanoui(6);
    const { cases } = appliquerSoin({ ...tard, journee: { ...tard.journee, minute: 20 * 60 - 10 } }, 'calin');

    expect(cases.map((c) => c.premiereFois ?? c.soin)).toEqual(['calin', 'premierSourire', 'coucher']);
  });

  it('la Case de Première fois ne compte pas comme soin du soir', () => {
    const soir = bebeEpanoui(6);
    const { etat } = appliquerSoin(appliquerSoin({ ...soir, journee: { ...soir.journee, minute: 17 * 60 + 50 } }, 'calin').etat, 'coucher');

    // Le Câlin de 17 h 50 n'est pas un soin du soir ; la Case de Première fois (18 h) non plus.
    expect(etat.journee.coucher).toBe('bacle');
  });
});

describe('« En avance ! »', () => {
  // 1 mois = 4,33 semaines : l'âge minimum du premier sourire tombe entre la 4ᵉ et la 6ᵉ semaine.
  it.each([
    ['premierSourire', 6, true],
    ['premierSourire', 8, false],
    ['premiersPas', 52, true],
    ['premiersPas', 54, true],
    ['premiersPas', 56, false],
  ] as const)('%s à %i semaines : en avance = %s', (id, ageSemaines, attendu) => {
    expect(premiereFoisEnAvance(id, ageSemaines)).toBe(attendu);
  });
});

describe('Déblocages', () => {
  /** Fait arriver toutes les Premières fois possibles à cet âge. */
  function toutesCellesDe(ageSemaines: number): EtatPartie {
    let etat = bebeEpanoui(ageSemaines);
    for (let i = 0; i < 15; i++) etat = appliquerSoin({ ...etat, journee: { ...etat.journee, minute: 8 * 60 } }, 'calin').etat;
    return etat;
  }

  it('le Pot attend « Premier mot »', () => {
    expect(soinPossible(toutesCellesDe(42), 'pot')).toBe(false);
    expect(soinPossible(toutesCellesDe(44), 'pot')).toBe(true);
  });

  it('Nourrir et le Bain raccourcissent, les histoires longues s\'ouvrent', () => {
    const petit = toutesCellesDe(60);
    const grand = toutesCellesDe(130);

    expect(dureeDuSoin(grand, 'nourrir')).toBeLessThan(dureeDuSoin(petit, 'nourrir'));
    expect(dureeDuSoin(grand, 'bain')).toBeLessThan(dureeDuSoin(petit, 'bain'));
    expect(choixDuSoin(petit, 'histoire').histoireLongue).toBe(false);
    expect(choixDuSoin(grand, 'histoire').histoireLongue).toBe(true);
  });

  it.each([
    ['chaiseHaute', 26],
    ['comptines', 26],
    ['morceaux', 26],
    ['culottes', 130],
  ] as const)('%s s\'ouvre avec sa Première fois', (deblocage, ageSemaines) => {
    expect(estDebloque(bebeEpanoui(ageSemaines), deblocage)).toBe(false);
    expect(estDebloque(toutesCellesDe(ageSemaines), deblocage)).toBe(true);
  });

  it.each([
    ['aliments', 24, 26],
    ['lit', 76, 78],
  ] as const)('%s s\'ouvre avec l\'âge seul', (deblocage, avant, apres) => {
    const sansRien = nouveauNe();
    expect(estDebloque({ ...sansRien, bebe: { ...sansRien.bebe, ageSemaines: avant } }, deblocage)).toBe(false);
    expect(estDebloque({ ...sansRien, bebe: { ...sansRien.bebe, ageSemaines: apres } }, deblocage)).toBe(true);
  });

  it('les aliments au choix de Nourrir arrivent à 6 mois', () => {
    const sansRien = nouveauNe();
    expect(choixDuSoin({ ...sansRien, bebe: { ...sansRien.bebe, ageSemaines: 26 } }, 'nourrir').aliments).toContain('legumes');
  });
});
