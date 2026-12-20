import { describe, expect, it } from 'vitest';
import {
  appliquerSoin,
  dureeDuSoin,
  naitre,
  SOINS_DISPONIBLES,
  SoinImpossible,
  soinPossible,
  type EtatPartie,
} from './index';

const HUIT_HEURES = 8 * 60;
const VINGT_HEURES = 20 * 60;
/** Avec des produits de toilette, que le Trousseau n'offre pas. */
const nouveauNe = (): EtatPartie => {
  const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
  return { ...etat, stock: { ...etat.stock, toilette: 10 } };
};
const journeeA = (minute: number): EtatPartie => {
  const etat = nouveauNe();
  return { ...etat, journee: { ...etat.journee, minute } };
};

describe('Les 10 Soins', () => {
  it('sont proposés dans l\'ordre de la grille', () => {
    expect(SOINS_DISPONIBLES).toEqual([
      'calin',
      'changer',
      'pot',
      'nourrir',
      'histoire',
      'jouer',
      'bain',
      'balade',
      'sieste',
      'coucher',
    ]);
  });

  it.each([
    ['calin', 10],
    ['changer', 15],
    ['nourrir', 30],
    ['histoire', 20],
    ['jouer', 15],
    ['bain', 30],
    ['balade', 60],
    ['sieste', 60],
    ['coucher', 30],
  ] as const)('%s dure %i minutes par défaut', (soin, duree) => {
    expect(dureeDuSoin(nouveauNe(), soin)).toBe(duree);
    expect(appliquerSoin(nouveauNe(), soin).etat.journee.minute).toBe(HUIT_HEURES + duree);
  });

  it.each([
    [15, HUIT_HEURES + 15],
    [30, HUIT_HEURES + 30],
    [60, HUIT_HEURES + 60],
  ])('Jouer dure %i minutes au choix', (duree, arrivee) => {
    expect(dureeDuSoin(nouveauNe(), 'jouer', { duree })).toBe(duree);
    expect(appliquerSoin(nouveauNe(), 'jouer', { duree }).etat.journee.minute).toBe(arrivee);
  });

  it.each([60, 90, 120])('la Sieste dure %i minutes au choix', (duree) => {
    expect(appliquerSoin(nouveauNe(), 'sieste', { duree }).etat.journee.minute).toBe(HUIT_HEURES + duree);
  });

  it('refuse une durée qui n\'est pas proposée', () => {
    expect(soinPossible(nouveauNe(), 'jouer', { duree: 45 })).toBe(false);
    expect(() => appliquerSoin(nouveauNe(), 'sieste', { duree: 30 })).toThrow(SoinImpossible);
  });
});

describe('Déblocages', () => {
  const avec = (...deblocages: EtatPartie['deblocages']): EtatPartie => ({ ...nouveauNe(), deblocages });

  it('le Pot reste verrouillé tant que « Premier mot » ne l\'a pas débloqué', () => {
    expect(soinPossible(nouveauNe(), 'pot')).toBe(false);
    expect(() => appliquerSoin(nouveauNe(), 'pot')).toThrow(SoinImpossible);
  });

  it('une fois débloqué, le Pot dure 10 minutes', () => {
    const etat = avec('pot');

    expect(soinPossible(etat, 'pot')).toBe(true);
    expect(appliquerSoin(etat, 'pot').etat.journee.minute).toBe(HUIT_HEURES + 10);
  });

  it('l\'histoire longue (40 min) attend « Première phrase »', () => {
    expect(soinPossible(nouveauNe(), 'histoire', { histoireLongue: true })).toBe(false);
    expect(appliquerSoin(avec('histoireLongue'), 'histoire', { histoireLongue: true }).etat.journee.minute).toBe(
      HUIT_HEURES + 40,
    );
  });

  it('Nourrir et le Bain raccourcissent à 20 minutes avec leurs Premières fois', () => {
    expect(dureeDuSoin(avec('nourrirSeul'), 'nourrir')).toBe(20);
    expect(dureeDuSoin(avec('seLaveLesMains'), 'bain')).toBe(20);
  });
});

describe('Fin de Journée à 20 h', () => {
  it('grise un Soin dont la durée choisie dépasserait 20 h', () => {
    const etat = journeeA(VINGT_HEURES - 30);

    expect(soinPossible(etat, 'jouer', { duree: 30 })).toBe(true);
    expect(soinPossible(etat, 'jouer', { duree: 60 })).toBe(false);
    expect(soinPossible(etat, 'balade')).toBe(false);
  });

  it('le Coucher reste toujours possible, même passé 20 h', () => {
    expect(soinPossible(journeeA(VINGT_HEURES - 5), 'coucher')).toBe(true);
  });
});

describe('Fatigue selon le Stade', () => {
  it("un nouveau-né se fatigue plus vite qu'un enfant de 2 ans, pour le même Soin", () => {
    const deuxAns: EtatPartie = { ...nouveauNe(), bebe: { ...nouveauNe().bebe, ageSemaines: 104 } };
    const energieApresHistoire = (etat: EtatPartie) => appliquerSoin(etat, 'histoire').etat.jauges.energie;

    expect(energieApresHistoire(nouveauNe())).toBeLessThan(energieApresHistoire(deuxAns));
  });
});

describe('Trésors de famille dans les textes des Cases (spec §8)', () => {
  /** Les voix off des Câlins d'une Journée, sur plusieurs graines. */
  function voixOffDesCalins(objets: EtatPartie['objets']): string[] {
    return [1, 2, 3, 4, 5, 6, 7, 8].flatMap((graine) => {
      let etat: EtatPartie = { ...naitre({ prenom: 'Lou', sexe: 'fille' }, graine), objets };
      const lues: string[] = [];
      for (let i = 0; i < 6; i++) {
        etat = appliquerSoin(etat, 'calin').etat;
        lues.push(etat.journee.journal.at(-1)!.voixOff);
      }
      return lues;
    });
  }

  it('la malle aux souvenirs se glisse parfois dans la voix off d\'un Câlin, au plus une fois par Journée', () => {
    const lues = voixOffDesCalins(['malleAuxSouvenirs']);

    expect(lues).toContain('case.tresor.malleAuxSouvenirs');
    expect(lues.filter((v) => v === 'case.tresor.malleAuxSouvenirs').length).toBeLessThanOrEqual(8);
  });

  it('sans le Trésor, jamais', () => {
    expect(voixOffDesCalins([])).not.toContain('case.tresor.malleAuxSouvenirs');
  });
});
