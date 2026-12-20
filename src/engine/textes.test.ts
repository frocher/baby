import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, ouvrir, voixOffDeNaissance, type EtatPartie, type MomentLocal, type PremiereFoisVecue, type SoinId } from './index';

const nouveauNe = (graine = 42) => naitre({ prenom: 'Lou', sexe: 'fille' }, graine);
const aLAge = (etat: EtatPartie, ageSemaines: number): EtatPartie => ({ ...etat, bebe: { ...etat.bebe, ageSemaines } });
const avecPremierePhrase = (etat: EtatPartie): EtatPartie => ({
  ...etat,
  premieresFois: [{ id: 'premierePhrase', ageSemaines: 104, case: { minute: 480, bulle: '', voixOff: '', expression: 'content' } } satisfies PremiereFoisVecue],
});
/** Une Personnalité sans lien avec le Câlin : sa bulle reste ordinaire. */
const sansIndice = (etat: EtatPartie): EtatPartie => ({ ...etat, personnalite: { favorise: 'hygiene', freine: 'alimentation' } });
const premiereCase = (etat: EtatPartie, soin: SoinId) => appliquerSoin(etat, soin).cases[0]!;

describe('Langage des bulles des Soins', () => {
  it.each([
    [0, '0-6'],
    [30, '6-12'],
    [60, '12-18'],
    [100, '18-36'],
  ])('à %i semaines, la bulle et la voix off suivent le Stade %s', (semaines, stade) => {
    const vignette = premiereCase(sansIndice(aLAge(nouveauNe(), semaines)), 'calin');

    expect(vignette.bulle).toMatch(new RegExp(`^case\\.calin\\.${stade}\\.bulle\\.[1-6]$`));
    expect(vignette.voixOff).toMatch(new RegExp(`^case\\.calin\\.${stade}\\.voixOff\\.[1-6]$`));
  });

  it('après « Première phrase », la bulle passe aux phrases ; la voix off reste celle du Stade', () => {
    const vignette = premiereCase(sansIndice(avecPremierePhrase(aLAge(nouveauNe(), 110))), 'calin');

    expect(vignette.bulle).toMatch(/^case\.calin\.phrases\.bulle\.[1-6]$/);
    expect(vignette.voixOff).toMatch(/^case\.calin\.18-36\.voixOff\.[1-6]$/);
  });

  it('tire parmi les 6 variantes', () => {
    const bulles = new Set(Array.from({ length: 200 }, (_, hasard) => premiereCase({ ...sansIndice(nouveauNe()), hasard }, 'calin').bulle));

    expect(bulles.size).toBe(6);
  });
});

describe('Voix off de la Journée', () => {
  /** Lou, sans Imprévu ni Petit bonheur pour ne garder que les Cases de Câlin. */
  const calins = (etat: EtatPartie, fois: number) => {
    let courant = sansIndice(etat);
    for (let i = 0; i < fois; i++) courant = appliquerSoin(courant, 'calin').etat;
    return courant.journee.journal.filter((vignette) => vignette.soin === 'calin').map((vignette) => vignette.voixOff);
  };

  it.each([1, 2, 3, 4, 5])('ne répète aucune voix off dans la même Journée (graine %i)', (graine) => {
    const voixOff = calins(nouveauNe(graine), 6);

    expect(new Set(voixOff).size).toBe(6);
  });

  it('au-delà des 6 variantes, ne redit jamais deux fois de suite la même', () => {
    const voixOff = calins(nouveauNe(), 14);

    voixOff.slice(1).forEach((voix, i) => expect(voix).not.toBe(voixOff[i]));
  });
});

describe('Variantes des Cases spéciales', () => {
  const graines = Array.from({ length: 40 }, (_, i) => i);
  /** La variante d'une clé `….<n>` et la partie qui la précède. */
  const numero = (cle: string | undefined) => /\.(\d)$/.exec(cle ?? '')?.[1];

  it('la grande Case d\'une Première fois a 3 variantes, bulle et voix off assorties', () => {
    const cases = graines.map((hasard) => {
      const etat = { ...nouveauNe(), hasard };
      const epanoui: EtatPartie = {
        ...etat,
        bebe: { ...etat.bebe, ageSemaines: 6 },
        epanouissement: { alimentation: 5000, hygiene: 5000, curiosite: 5000, langage: 5000, motricite: 5000 },
      };
      return appliquerSoin(epanoui, 'calin').cases[1]!;
    });

    for (const vignette of cases) {
      expect(vignette.bulle).toMatch(/^case\.premiereFois\.premierSourire\.bulle\.[1-3]$/);
      expect(numero(vignette.voixOff)).toBe(numero(vignette.bulle));
    }
    expect(new Set(cases.map((vignette) => vignette.bulle)).size).toBe(3);
  });

  it('la Première fois ne décale pas le hasard de la partie', () => {
    const etat = nouveauNe();
    const epanoui: EtatPartie = { ...etat, bebe: { ...etat.bebe, ageSemaines: 6 }, epanouissement: { alimentation: 5000, hygiene: 5000, curiosite: 5000, langage: 5000, motricite: 5000 } };

    expect(appliquerSoin(epanoui, 'calin').etat.hasard).toBe(appliquerSoin(etat, 'calin').etat.hasard);
  });

  it('la Case d\'anniversaire a 3 variantes', () => {
    const le = (jour: number): MomentLocal => ({ annee: 2026, mois: 12, jour, heure: 9, minute: 0 });
    const ouvertures = graines.map((hasard) => {
      const etat = ouvrir({ ...nouveauNe(), hasard }, le(20));
      const couche = appliquerSoin({ ...etat, bebe: { ...etat.bebe, ageSemaines: 50 } }, 'coucher').etat;
      return ouvrir(couche, le(21)).journee.ouverture!;
    });

    for (const ouverture of ouvertures) {
      expect(ouverture.recitatif).toBe('case.anniversaire.12.recitatif');
      expect(ouverture.bulle).toMatch(/^case\.anniversaire\.12\.bulle\.[1-3]$/);
      expect(numero(ouverture.voixOff)).toBe(numero(ouverture.bulle));
    }
    expect(new Set(ouvertures.map((ouverture) => ouverture.bulle)).size).toBe(3);
  });

  it('la Case de Mamie qui remet le Trousseau a 3 variantes', () => {
    const ouvertures = graines.map((graine) => nouveauNe(graine).journee.ouverture!);

    for (const ouverture of ouvertures) {
      expect(ouverture.bulle).toMatch(/^mamie\.trousseau\.bulle\.[1-3]$/);
      expect(numero(ouverture.voixOff)).toBe(numero(ouverture.bulle));
    }
    expect(new Set(ouvertures.map((ouverture) => ouverture.bulle)).size).toBe(3);
  });

  it('la Case de naissance a 3 voix off, assorties au premier cri', () => {
    const naissances = graines.map((graine) => nouveauNe(graine).naissance);

    for (const naissance of naissances) expect(voixOffDeNaissance(naissance)).toBe(`naissance.case.voixOff.${numero(naissance.cri)}`);
    expect(new Set(naissances.map(voixOffDeNaissance)).size).toBe(3);
  });
});
