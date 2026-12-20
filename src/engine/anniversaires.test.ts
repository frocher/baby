import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, ouvrir, type EtatPartie, type MomentLocal } from './index';

const le = (jour: number, heure: number): MomentLocal => ({ annee: 2026, mois: 12, jour, heure, minute: 0 });

/** Un Bébé de cet âge, couché le 20 décembre au soir. */
function coucheA(ageSemaines: number): EtatPartie {
  const etat = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, 42), le(20, 9));
  return appliquerSoin({ ...etat, bebe: { ...etat.bebe, ageSemaines } }, 'coucher').etat;
}

describe('Anniversaires', () => {
  it.each([
    [50, 12],
    [102, 24],
  ])('la Journée qui franchit l\'âge (%i semaines + 2) s\'ouvre sur une Case d\'anniversaire offerte', (age, mois) => {
    const lendemain = ouvrir(coucheA(age), le(21, 9));

    expect(lendemain.journee.ouverture).toEqual({
      recitatif: `case.anniversaire.${mois}.recitatif`,
      bulle: expect.stringMatching(new RegExp(`^case\\.anniversaire\\.${mois}\\.bulle\\.[1-3]$`)),
      voixOff: expect.stringMatching(new RegExp(`^case\\.anniversaire\\.${mois}\\.voixOff\\.[1-3]$`)),
      scene: `anniversaire.${mois / 12}`,
    });
    // Offerte : elle ne prend pas de temps sur la Journée.
    expect(lendemain.journee.minute).toBe(8 * 60);
    expect(lendemain.journee.journal).toEqual([]);
  });

  it.each([48, 52, 76])('pas d\'anniversaire pour une Journée qui ne franchit pas 12 ou 24 mois (%i semaines)', (age) => {
    expect(ouvrir(coucheA(age), le(21, 9)).journee.ouverture).toBeUndefined();
  });
});
