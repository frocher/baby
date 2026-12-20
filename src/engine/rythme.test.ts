import { describe, expect, it } from 'vitest';
import { ageDuBebe, appliquerSoin, naitre, ouvrir, stadeDuBebe, type EtatPartie, type MomentLocal } from './index';

/** Un instant à l'heure locale de l'appareil, en décembre 2026. */
const le = (jour: number, heure: number, minute = 0): MomentLocal => ({ annee: 2026, mois: 12, jour, heure, minute });

const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

/** Des Câlins jusqu'à l'heure donnée (à l'heure du Bébé). */
function calinsJusqua(etat: EtatPartie, minute: number): EtatPartie {
  let courant = etat;
  while (courant.journee.minute < minute) courant = appliquerSoin(courant, 'calin').etat;
  return courant;
}

/** Une Journée soignée jusqu'au soir, puis le Coucher. */
const journeeComplete = (etat: EtatPartie) => appliquerSoin(calinsJusqua(etat, 19 * 60), 'coucher').etat;

describe('Jour de jeu', () => {
  it('une Journée laissée en plan se reprend telle quelle le même jour réel', () => {
    const ouverte = ouvrir(nouveauNe(), le(20, 9));
    const enCours = appliquerSoin(appliquerSoin(ouverte, 'calin').etat, 'nourrir').etat;

    expect(ouvrir(enCours, le(20, 22))).toEqual(enCours);
  });

  it('après le Coucher, la Journée suivante attend le lendemain réel à 4 h', () => {
    const couche = appliquerSoin(ouvrir(nouveauNe(), le(20, 9)), 'coucher').etat;

    expect(ouvrir(couche, le(21, 3, 59))).toEqual(couche);

    const lendemain = ouvrir(couche, le(21, 4));
    expect(lendemain.journee).toEqual({ minute: 8 * 60, terminee: false, meteo: expect.any(String), journal: [], jour: '2026-12-21', coucher: null });
    expect(lendemain.bebe.ageSemaines).toBe(2);
  });

  it('une Journée laissée en plan jusqu\'au lendemain se termine par un Coucher forcé et une nouvelle Journée commence', () => {
    const enPlan = appliquerSoin(ouvrir(nouveauNe(), le(20, 9)), 'calin').etat;

    const lendemain = ouvrir(enPlan, le(21, 7));

    expect(lendemain.journee).toEqual({ minute: 8 * 60, terminee: false, meteo: expect.any(String), journal: [], jour: '2026-12-21', coucher: null });
    expect(lendemain.bebe.ageSemaines).toBe(2);
  });
});

describe('Âge', () => {
  it('chaque Journée jouée ajoute 2 semaines : après 10 Couchers, le Bébé a 4 mois et 2 semaines', () => {
    let etat = nouveauNe();
    for (let jour = 1; jour <= 11; jour++) {
      etat = ouvrir(etat, le(jour, 9));
      if (jour <= 10) etat = journeeComplete(etat);
    }

    expect(etat.bebe.ageSemaines).toBe(20);
    expect(ageDuBebe(etat.bebe.ageSemaines)).toEqual({ mois: 4, semaines: 2 });
    expect(stadeDuBebe(etat.bebe.ageSemaines)).toBe('0-6');
  });
});

describe('Absences et horloge', () => {
  const coucheLe20 = () => appliquerSoin(ouvrir(nouveauNe(), le(20, 9)), 'coucher').etat;

  it('après une semaine d\'absence, une seule Journée attend : le Bébé n\'a vieilli que de 2 semaines', () => {
    const retour = ouvrir(coucheLe20(), le(27, 18));

    expect(retour.bebe.ageSemaines).toBe(2);
    expect(retour.journee).toMatchObject({ jour: '2026-12-27', minute: 8 * 60, journal: [] });
    expect(ouvrir(retour, le(27, 23))).toEqual(retour);
  });

  it('une Journée laissée en plan pendant une semaine ne fait vieillir le Bébé qu\'une fois', () => {
    const enPlan = appliquerSoin(ouvrir(nouveauNe(), le(20, 9)), 'calin').etat;

    expect(ouvrir(enPlan, le(27, 18)).bebe.ageSemaines).toBe(2);
  });

  it('passe d\'un mois et d\'une année à l\'autre', () => {
    const reveillon = appliquerSoin(ouvrir(nouveauNe(), le(31, 21)), 'coucher').etat;

    expect(ouvrir(reveillon, { annee: 2027, mois: 1, jour: 1, heure: 2, minute: 0 })).toEqual(reveillon);
    expect(ouvrir(reveillon, { annee: 2027, mois: 1, jour: 1, heure: 4, minute: 0 }).journee.jour).toBe('2027-01-01');
  });

  it('tolère un recul de l\'horloge : la Journée en cours continue telle quelle', () => {
    const lendemain = ouvrir(coucheLe20(), le(21, 10));
    const enCours = appliquerSoin(lendemain, 'calin').etat;

    expect(ouvrir(enCours, le(20, 23))).toEqual(enCours);
    expect(ouvrir(enCours, le(21, 1))).toEqual(enCours);
  });

  it('suit l\'heure locale après un changement de fuseau', () => {
    // Couché à Paris le 20 au soir, rouvert à 5 h à New York le 21 : nouvelle Journée.
    expect(ouvrir(coucheLe20(), le(21, 5)).bebe.ageSemaines).toBe(2);
  });
});

describe('Coucher et énergie du lendemain', () => {
  const energieDuLendemain = (veille: EtatPartie) => ouvrir(veille, le(21, 8)).jauges.energie;
  const premiereJournee = () => ouvrir(nouveauNe(), le(20, 9));
  const apresJourneeComplete = energieDuLendemain(journeeComplete(premiereJournee()));

  it('un Coucher bâclé, sans soins du soir, fait démarrer la Journée suivante avec moins d\'énergie', () => {
    const bacle = appliquerSoin(calinsJusqua(premiereJournee(), 12 * 60), 'coucher').etat;

    expect(energieDuLendemain(bacle)).toBeLessThan(apresJourneeComplete);
  });

  it('une Journée laissée inachevée jusqu\'au lendemain fait démarrer la suivante avec moins d\'énergie', () => {
    const inachevee = calinsJusqua(premiereJournee(), 19 * 60);

    expect(energieDuLendemain(inachevee)).toBeLessThan(apresJourneeComplete);
  });

  it('à 20 h, le Bébé s\'endort seul : Coucher forcé, et moins d\'énergie le lendemain', () => {
    const vingtHeures = calinsJusqua(premiereJournee(), 20 * 60);

    expect(vingtHeures.journee).toMatchObject({ minute: 20 * 60, terminee: true, coucher: 'force' });
    expect(vingtHeures.journee.journal.at(-1)).toMatchObject({ minute: 20 * 60, soin: 'coucher' });
    expect(energieDuLendemain(vingtHeures)).toBeLessThan(apresJourneeComplete);
  });
});

describe('Une Journée close avant 20 h', () => {
  const premiereJournee = () => ouvrir(nouveauNe(), le(20, 9));
  const lendemain = (veille: EtatPartie) => ouvrir(veille, le(21, 8));

  it('couché tôt, le Bébé vit quand même ses heures jusqu\'à 20 h : il dort jusqu\'au soir et se réveille plus affamé et moins amusé', () => {
    const coucheTot = appliquerSoin(premiereJournee(), 'coucher').etat;
    const nourriLeSoir = appliquerSoin(calinsJusqua(premiereJournee(), 18 * 60 + 30), 'nourrir').etat;
    const coucheLeSoir = appliquerSoin(nourriLeSoir, 'coucher').etat;

    expect(coucheTot.jauges.satiete).toBeLessThan(premiereJournee().jauges.satiete - 30);
    expect(lendemain(coucheTot).jauges.satiete).toBeLessThan(lendemain(coucheLeSoir).jauges.satiete);
    expect(lendemain(coucheTot).jauges.amusement).toBeLessThan(lendemain(coucheLeSoir).jauges.amusement);
  });

  it('couché tôt, il dort : son énergie ne baisse pas jusqu\'à 20 h', () => {
    const avant = premiereJournee();
    const coucheTot = appliquerSoin(avant, 'coucher').etat;

    expect(coucheTot.jauges.energie).toBeGreaterThan(avant.jauges.energie - 10);
  });

  it('une Journée laissée en plan ne passe pas : le Bébé attend le Parent, ses Jauges ne bougent pas', () => {
    const enPlan = appliquerSoin(premiereJournee(), 'calin').etat;
    const { energie: _energie, ...jauges } = lendemain(enPlan).jauges;
    const { energie: _avant, ...avant } = enPlan.jauges;

    expect(jauges).toEqual(avant);
  });
});
