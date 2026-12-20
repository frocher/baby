import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, type EtatPartie } from '../engine';
import { lirePreferences } from './preferences';
import { apresExport, apresJourneeJouee, apresRentree, journeeTerminee, rappelExport, reporterRappel } from './suivi';

const depart = () => lirePreferences(undefined).sauvegarde;
const jouer = (n: number, suivi = depart()) => {
  for (let i = 0; i < n; i++) suivi = apresJourneeJouee(suivi);
  return suivi;
};

describe('Après le premier Coucher', () => {
  it('demande le stockage persistant et invite à installer le jeu, une seule fois', () => {
    const premier = apresJourneeJouee(depart());
    expect(premier).toMatchObject({ persistanceDemandee: true, invitationInstallation: true });

    const lue = { ...premier, invitationInstallation: false };
    expect(apresJourneeJouee(lue).invitationInstallation).toBe(false);
  });
});

describe("Rappel d'export", () => {
  it('ne rappelle rien pendant les 6 premières Journées jouées', () => {
    expect(rappelExport(jouer(6))).toBeNull();
  });

  it('rappelle d\'exporter au bout de 7 Journées jouées', () => {
    expect(rappelExport(jouer(7))).toBe('journees');
  });

  it("repart de zéro après un export", () => {
    const exporte = apresExport(jouer(7), new Date('2026-12-20T18:30:00Z'));

    expect(exporte.dernierExport).toBe('2026-12-20T18:30:00.000Z');
    expect(rappelExport(exporte)).toBeNull();
    expect(rappelExport(jouer(6, exporte))).toBeNull();
    expect(rappelExport(jouer(7, exporte))).toBe('journees');
  });

  it("se reporte d'un toucher jusqu'à la Journée suivante", () => {
    const reporte = reporterRappel(jouer(7));

    expect(rappelExport(reporte)).toBeNull();
    expect(rappelExport(jouer(1, reporte))).toBe('journees');
  });

  it('rappelle à chaque Rentrée, même juste après un export', () => {
    const exporte = apresExport(jouer(3), new Date('2026-12-20T18:30:00Z'));
    const rentree = apresRentree(exporte);

    expect(rappelExport(rentree)).toBe('rentree');
    expect(rappelExport(reporterRappel(rentree))).toBeNull();
    expect(rappelExport(jouer(1, reporterRappel(rentree)))).toBe('rentree');
    expect(rappelExport(apresExport(rentree, new Date('2026-12-21T18:30:00Z')))).toBeNull();
  });
});

describe('Journée jouée', () => {
  const ouverte = { ...naitre({ prenom: 'Lou', sexe: 'fille' }, 42) };
  ouverte.journee = { ...ouverte.journee, jour: '2026-12-20' };
  const couchee = appliquerSoin(ouverte, 'coucher').etat;
  const lendemain = (etat: EtatPartie): EtatPartie => ({
    ...etat,
    journee: { ...etat.journee, jour: '2026-12-21', terminee: false, journal: [], coucher: null },
  });

  it('compte une Journée quand le Coucher la termine', () => {
    expect(journeeTerminee(ouverte, couchee)).toBe(true);
  });

  it("compte une Journée laissée en plan que le lendemain termine d'un Coucher forcé", () => {
    expect(journeeTerminee(ouverte, lendemain(ouverte))).toBe(true);
  });

  it('ne compte pas deux fois une Journée déjà couchée, ni un simple Soin, ni la première ouverture', () => {
    expect(journeeTerminee(couchee, lendemain(couchee))).toBe(false);
    expect(journeeTerminee(ouverte, appliquerSoin(ouverte, 'calin').etat)).toBe(false);
    const neeSansJour = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
    expect(journeeTerminee(neeSansJour, ouverte)).toBe(false);
    expect(journeeTerminee(undefined, ouverte)).toBe(false);
  });
});
