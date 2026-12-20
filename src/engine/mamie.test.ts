import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, ouvrir, reglerGuidage, soinConseille, visiter, type EtatPartie, type Jauges, type SoinId } from './index';

const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42, '2026-12-20');

function avecJauges(etat: EtatPartie, jauges: Partial<Jauges>): EtatPartie {
  return { ...etat, jauges: { ...etat.jauges, ...jauges } };
}

function soigner(etat: EtatPartie, ...soins: SoinId[]): EtatPartie {
  return soins.reduce((e, soin) => appliquerSoin(e, soin).etat, etat);
}

describe('Première Journée : Mamie et le Trousseau', () => {
  it('la Journée s\'ouvre sur la Case de Mamie qui remet le Trousseau', () => {
    const { journee } = nouveauNe();

    expect(journee.ouverture).toEqual({
      recitatif: 'mamie.trousseau.recitatif',
      bulle: 'mamie.trousseau.bulle',
      voixOff: 'mamie.trousseau.voixOff',
    });
    expect(journee.journal).toEqual([]);
  });
});

describe('Guidage de Mamie', () => {
  const pleines: Jauges = { energie: 90, satiete: 90, proprete: 90, amusement: 90 };

  it.each([
    ['satiete', 'nourrir'],
    ['proprete', 'changer'],
    ['amusement', 'jouer'],
  ] as const)('quand la %s est la plus basse, Mamie conseille %s', (jauge, soin) => {
    const etat = avecJauges(nouveauNe(), { ...pleines, [jauge]: 20 });

    expect(soinConseille(etat)).toBe(soin);
  });

  it('ne conseille jamais le Coucher, qui finirait la Journée', () => {
    const fatigue = avecJauges(nouveauNe(), { ...pleines, energie: 5 });

    expect(soinConseille(fatigue)).not.toBe('coucher');
    expect(soinConseille(fatigue)).toBeDefined();
  });

  it('guide les 4 premiers Soins, puis se tait', () => {
    const apresTrois = soigner(nouveauNe(), 'calin', 'calin', 'calin');
    expect(soinConseille(apresTrois)).toBeDefined();

    expect(soinConseille(soigner(apresTrois, 'calin'))).toBeUndefined();
  });

  it('ne guide que la toute première Journée', () => {
    const soir = { annee: 2026, mois: 12, jour: 20, heure: 21, minute: 0 };
    const lendemain = { annee: 2026, mois: 12, jour: 21, heure: 7, minute: 0 };
    const premiere = soigner(ouvrir(nouveauNe(), soir), 'calin', 'coucher');

    expect(soinConseille(ouvrir(premiere, lendemain))).toBeUndefined();
  });

  it('se tait quand le guidage est désactivé dans les Réglages, et reprend si on le réactive', () => {
    const sansGuidage = reglerGuidage(nouveauNe(), false);
    expect(soinConseille(sansGuidage)).toBeUndefined();

    expect(soinConseille(reglerGuidage(sansGuidage, true))).toBeDefined();
  });

  it.each(['boutique', 'album', 'evenement'] as const)('revient une seule fois à la première visite : %s', (lieu) => {
    const premiere = visiter(nouveauNe(), lieu);
    expect(premiere.replique).toBe(`mamie.premiereVisite.${lieu}`);

    expect(visiter(premiere.etat, lieu).replique).toBeUndefined();
  });

  it('chaque lieu a sa propre première visite', () => {
    const apresAlbum = visiter(nouveauNe(), 'album').etat;

    expect(visiter(apresAlbum, 'boutique').replique).toBe('mamie.premiereVisite.boutique');
  });

  it('ne dit rien aux premières visites si le guidage est désactivé', () => {
    const sansGuidage = reglerGuidage(nouveauNe(), false);

    expect(visiter(sansGuidage, 'album').replique).toBeUndefined();
  });
});
