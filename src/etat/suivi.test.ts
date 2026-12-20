import { describe, expect, it } from 'vitest';
import { lirePreferences } from './preferences';
import { apresExport, apresJourneeJouee, apresRentree, rappelExport, reporterRappel } from './suivi';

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
