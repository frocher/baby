import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, SoinImpossible, soinPossible, type EtatPartie, type Jauges, type SoinId } from './index';

const HUIT_HEURES = 8 * 60;

describe('Naissance', () => {
  it('fait naître un Bébé et ouvre une Journée à 8 h, Planche vide', () => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

    expect(etat.bebe).toEqual({ prenom: 'Lou', sexe: 'fille', ageSemaines: 0 });
    expect(etat.journee.minute).toBe(HUIT_HEURES);
    expect(etat.journee.terminee).toBe(false);
    expect(etat.journee.journal).toEqual([]);
  });

  it('donne au Bébé 4 Jauges en pourcentage', () => {
    const { jauges } = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

    expect(Object.keys(jauges).sort()).toEqual(['amusement', 'energie', 'proprete', 'satiete']);
    for (const valeur of Object.values(jauges)) {
      expect(valeur).toBeGreaterThanOrEqual(0);
      expect(valeur).toBeLessThanOrEqual(100);
    }
  });
});

describe('Soins', () => {
  const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

  it('un Câlin fait avancer l\'heure du Bébé de 10 minutes et ajoute sa Case au Journal', () => {
    const { etat } = appliquerSoin(nouveauNe(), 'calin');

    expect(etat.journee.minute).toBe(HUIT_HEURES + 10);
    expect(etat.journee.journal).toHaveLength(1);
    expect(etat.journee.journal[0]).toMatchObject({ minute: HUIT_HEURES, soin: 'calin' });
  });

  it('Nourrir dure 30 minutes et fait remonter la satiété', () => {
    const affame = avecJauges(nouveauNe(), { satiete: 20 });

    const { etat } = appliquerSoin(affame, 'nourrir');

    expect(etat.journee.minute).toBe(HUIT_HEURES + 30);
    expect(etat.jauges.satiete).toBeGreaterThan(20);
  });

  it('Changer dure 15 minutes et fait remonter la propreté', () => {
    const sale = avecJauges(nouveauNe(), { proprete: 10 });

    const { etat } = appliquerSoin(sale, 'changer');

    expect(etat.journee.minute).toBe(HUIT_HEURES + 15);
    expect(etat.jauges.proprete).toBeGreaterThan(10);
  });

  it('une Jauge ne dépasse jamais 100 %', () => {
    const comble = avecJauges(nouveauNe(), { amusement: 100 });

    const { etat } = appliquerSoin(comble, 'calin');

    expect(etat.jauges.amusement).toBe(100);
  });
});

describe('Coucher', () => {
  const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

  it('termine la Journée et clôt le Journal par sa Case', () => {
    const { etat } = appliquerSoin(nouveauNe(), 'coucher');

    expect(etat.journee.terminee).toBe(true);
    expect(etat.journee.minute).toBe(HUIT_HEURES + 30);
    expect(etat.journee.journal.at(-1)).toMatchObject({ soin: 'coucher' });
  });

  it('aucun Soin n\'est possible une fois le Bébé couché', () => {
    const { etat: couche } = appliquerSoin(nouveauNe(), 'coucher');

    expect(soinPossible(couche, 'calin')).toBe(false);
    expect(soinPossible(couche, 'coucher')).toBe(false);
    expect(() => appliquerSoin(couche, 'calin')).toThrow(SoinImpossible);
  });
});

describe('Fin de Journée à 20 h', () => {
  const VINGT_HEURES = 20 * 60;
  const journeeA = (minute: number): EtatPartie => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
    return { ...etat, journee: { ...etat.journee, minute } };
  };

  it('un Soin qui finirait à 20 h pile reste possible', () => {
    expect(soinPossible(journeeA(VINGT_HEURES - 30), 'nourrir')).toBe(true);
  });

  it('un Soin qui dépasserait 20 h est impossible', () => {
    expect(soinPossible(journeeA(VINGT_HEURES - 20), 'nourrir')).toBe(false);
    expect(() => appliquerSoin(journeeA(VINGT_HEURES - 20), 'nourrir')).toThrow(SoinImpossible);
  });

  it('le Coucher reste toujours possible', () => {
    expect(soinPossible(journeeA(VINGT_HEURES - 5), 'coucher')).toBe(true);
    expect(appliquerSoin(journeeA(VINGT_HEURES - 5), 'coucher').etat.journee.terminee).toBe(true);
  });
});

describe('Textes des Cases et hasard à graine', () => {
  const soigner = (etat: EtatPartie, soins: SoinId[]) =>
    soins.reduce((courant, soin) => appliquerSoin(courant, soin).etat, etat);

  it('chaque Case porte une bulle et une voix off sous forme de clés de texte', () => {
    const { cases } = appliquerSoin(naitre({ prenom: 'Lou', sexe: 'fille' }, 42), 'nourrir');

    expect(cases[0]?.bulle).toMatch(/^case\.nourrir\.0-6\.bulle\./);
    expect(cases[0]?.voixOff).toMatch(/^case\.nourrir\.0-6\.voixOff\./);
  });

  it('la même graine donne le même Journal', () => {
    const soins: SoinId[] = ['calin', 'nourrir', 'changer', 'calin', 'coucher'];

    const premiere = soigner(naitre({ prenom: 'Lou', sexe: 'fille' }, 7), soins);
    const seconde = soigner(naitre({ prenom: 'Lou', sexe: 'fille' }, 7), soins);

    expect(seconde.journee.journal).toEqual(premiere.journee.journal);
  });

  it('les textes varient d\'une graine à l\'autre', () => {
    const voixOff = new Set(
      Array.from({ length: 30 }, (_, graine) =>
        appliquerSoin(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), 'calin').cases[0]?.voixOff,
      ),
    );

    expect(voixOff.size).toBeGreaterThan(1);
  });

  it('un état relu depuis sa sauvegarde JSON ne relance pas les tirages', () => {
    const avant = soigner(naitre({ prenom: 'Lou', sexe: 'fille' }, 3), ['calin', 'nourrir']);
    const relu = JSON.parse(JSON.stringify(avant)) as EtatPartie;

    expect(appliquerSoin(relu, 'changer')).toEqual(appliquerSoin(avant, 'changer'));
  });
});

describe('Scénario : Naissance, trois Soins, Coucher', () => {
  it('raconte la Journée en Cases, à l\'heure du Bébé', () => {
    let etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 2026);
    for (const soin of ['calin', 'nourrir', 'changer', 'coucher'] as const) {
      etat = appliquerSoin(etat, soin).etat;
    }

    expect(etat.journee.journal.map(({ minute, soin }) => [minute, soin])).toEqual([
      [8 * 60, 'calin'],
      [8 * 60 + 10, 'nourrir'],
      [8 * 60 + 40, 'changer'],
      [8 * 60 + 55, 'coucher'],
    ]);
    expect(etat.journee.minute).toBe(9 * 60 + 25);
    expect(etat.journee.terminee).toBe(true);
  });
});

function avecJauges(etat: EtatPartie, jauges: Partial<Jauges>): EtatPartie {
  return { ...etat, jauges: { ...etat.jauges, ...jauges } };
}
