import { describe, expect, it } from 'vitest';
import {
  appliquerSoin,
  estUnPetitBonheur,
  naitre,
  ouvrir,
  PETITS_BONHEURS,
  saisonDuBebe,
  soinPossible,
  type Case,
  type Domaine,
  type EtatPartie,
  type MomentLocal,
  type PetitBonheurId,
  type SoinId,
} from './index';

function jourNumero(n: number): MomentLocal {
  const date = new Date(Date.UTC(2026, 11, 21 + n));
  return { annee: date.getUTCFullYear(), mois: date.getUTCMonth() + 1, jour: date.getUTCDate(), heure: 9, minute: 0 };
}

/** Une Journée de Soins sans consommable, jusqu'au Coucher. */
function jouerLaJournee(etat: EtatPartie): EtatPartie {
  const ronde: SoinId[] = ['calin', 'jouer', 'histoire', 'balade'];
  let courant = etat;
  for (let i = 0; !courant.journee.terminee; i += 1) {
    const soin = ronde[i % ronde.length]!;
    courant = appliquerSoin(courant, soinPossible(courant, soin) ? soin : 'coucher').etat;
  }
  return courant;
}

/** Les Planches de `journees` Journées d'un Bébé, à partir de la deuxième (la première est guidée par Mamie). */
function planches(graine: number, journees: number, retoucher: (etat: EtatPartie) => EtatPartie = (e) => e): Case[][] {
  let etat = retoucher(ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), jourNumero(0)));
  etat = jouerLaJournee(etat);
  const resultat: Case[][] = [];
  for (let jour = 1; jour <= journees; jour += 1) {
    etat = jouerLaJournee(ouvrir(etat, jourNumero(jour)));
    resultat.push(etat.journee.journal);
  }
  return resultat;
}

const petitsBonheurs = (journal: readonly Case[]) => journal.filter(estUnPetitBonheur);

function compterParDomaine(cases: readonly Case[]): Partial<Record<Domaine, number>> {
  const compte: Partial<Record<Domaine, number>> = {};
  for (const vignette of cases) {
    const domaine = PETITS_BONHEURS[vignette.evenement as PetitBonheurId].domaine;
    if (domaine) compte[domaine] = (compte[domaine] ?? 0) + 1;
  }
  return compte;
}

describe('Petits bonheurs', () => {
  const enfances = Array.from({ length: 20 }, (_, i) => planches(i + 1, 30));
  const journees = enfances.flat();

  it('arrivent environ une Journée sur 2, au plus un par Journée', () => {
    const nombres = journees.map((journal) => petitsBonheurs(journal).length);
    const moyenne = nombres.reduce((a, b) => a + b, 0) / nombres.length;

    expect(Math.max(...nombres)).toBe(1);
    expect(moyenne).toBeGreaterThan(0.35);
    expect(moyenne).toBeLessThan(0.65);
  });

  it('sont offerts : une Case sans Soin, à l\'heure du Soin qui précède, avec sa scène', () => {
    for (const journal of journees) {
      journal.forEach((vignette, i) => {
        if (!estUnPetitBonheur(vignette)) return;
        const soinPrecedent = journal.slice(0, i).filter((c) => c.soin !== undefined).at(-1)!;
        const suivante = journal[i + 1];
        expect(vignette.soin).toBeUndefined();
        expect(vignette.scene).toMatch(new RegExp(`^evenement\\.${vignette.evenement}\\.`));
        // Le Petit bonheur ne prend pas de temps : le Soin suivant commence à la même minute.
        if (suivante?.soin) expect(suivante.minute).toBe(vignette.minute);
        expect(vignette.minute).toBeGreaterThan(soinPrecedent.minute);
      });
    }
  });

  it('ne coûtent ni temps ni Épanouissement, et ne changent pas les Jauges', () => {
    const base = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, 5), jourNumero(0));
    const etat = { ...base, mamie: { ...base.mamie, premiereJournee: false } };
    const resultats = Array.from({ length: 200 }, (_, hasard) => appliquerSoin({ ...etat, hasard }, 'balade'));
    const avec = resultats.find((r) => r.cases.some(estUnPetitBonheur));
    const sans = resultats.find((r) => !r.cases.some(estUnPetitBonheur));

    expect(avec).toBeDefined();
    expect(sans).toBeDefined();
    expect(avec!.etat.epanouissement).toEqual(sans!.etat.epanouissement);
    expect(avec!.etat.jauges).toEqual(sans!.etat.jauges);
    expect(avec!.etat.journee.minute).toBe(sans!.etat.journee.minute);
  });

  it("le premier de chaque sorte entre dans les souvenirs de l'Album, avec son âge", () => {
    const base = ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, 5), jourNumero(0));
    const etat = { ...base, mamie: { ...base.mamie, premiereJournee: false } };
    const avec = Array.from({ length: 200 }, (_, hasard) => appliquerSoin({ ...etat, hasard }, 'balade')).find((r) =>
      r.cases.some(estUnPetitBonheur),
    )!;
    const vignette = avec.cases.find(estUnPetitBonheur)!;

    expect(avec.etat.souvenirs).toEqual([{ ageSemaines: etat.bebe.ageSemaines, case: vignette }]);

    // Le même Petit bonheur, revécu, ne s'ajoute pas une deuxième fois.
    const lendemain = { ...avec.etat, journee: { ...avec.etat.journee, journal: [] } };
    const encore = Array.from({ length: 400 }, (_, hasard) => appliquerSoin({ ...lendemain, hasard }, 'balade')).find((r) =>
      r.cases.some((c) => c.evenement === vignette.evenement),
    )!;
    expect(encore.etat.souvenirs).toHaveLength(1);
  });

  it('aucun pendant la première Journée, que guide Mamie', () => {
    for (let graine = 1; graine <= 40; graine += 1) {
      const premiere = jouerLaJournee(ouvrir(naitre({ prenom: 'Lou', sexe: 'fille' }, graine), jourNumero(0)));
      expect(petitsBonheurs(premiere.journee.journal)).toEqual([]);
    }
  });

  it.each<Domaine>(['alimentation', 'hygiene', 'curiosite', 'langage', 'motricite'])(
    'sur de nombreuses Journées, celui du Domaine favorisé (%s) sort le plus souvent',
    (favorise) => {
      const freine: Domaine = favorise === 'hygiene' ? 'langage' : 'hygiene';
      const avecPersonnalite = (etat: EtatPartie) => ({ ...etat, personnalite: { favorise, freine } });
      const cases = Array.from({ length: 10 }, (_, i) => planches(100 + i, 30, avecPersonnalite)).flat(2).filter(estUnPetitBonheur);
      const compte = compterParDomaine(cases);
      const autres = Object.entries(compte).filter(([domaine]) => domaine !== favorise).map(([, n]) => n);

      expect(compte[favorise]).toBeGreaterThan(Math.max(...autres));
    },
  );
});

describe('Petits bonheurs supplémentaires (Cadeaux de Rentrée)', () => {
  /** Les Petits bonheurs tirés après une Balade, sur de nombreux états du hasard. */
  function tires(etat: EtatPartie): Set<string> {
    const deuxiemeJour = { ...etat, mamie: { ...etat.mamie, premiereJournee: false } };
    const ids = Array.from({ length: 2000 }, (_, hasard) => appliquerSoin({ ...deuxiemeJour, hasard }, 'balade').cases)
      .flat()
      .filter(estUnPetitBonheur)
      .map((vignette) => vignette.evenement!);
    return new Set(ids);
  }
  const aSeptMois = (etat: EtatPartie): EtatPartie => ({ ...etat, bebe: { ...etat.bebe, ageSemaines: 30 } });

  it('chaque Bébé a les 5 Petits bonheurs de base, et seulement eux', () => {
    const ids = tires(aSeptMois(naitre({ prenom: 'Lou', sexe: 'fille' }, 1)));

    expect([...ids].sort()).toEqual(['chanteToutSeul', 'danse', 'eclabousse', 'goutteTout', 'observeUnOiseau']);
  });

  it('un Petit bonheur débloqué rejoint le tirage, à son Stade', () => {
    const debloque = naitre({ prenom: 'Lou', sexe: 'fille' }, 1, undefined, { petitsBonheurs: ['bullesDeSavon', 'cabaneEnCouverture'] });

    expect(debloque.petitsBonheursDebloques).toEqual(['bullesDeSavon', 'cabaneEnCouverture']);
    const ids = tires(aSeptMois(debloque));
    expect(ids).toContain('bullesDeSavon');
    // La cabane en couverture attend le dernier Stade.
    expect(ids).not.toContain('cabaneEnCouverture');
  });

  it('un Petit bonheur de saison n\'arrive qu\'en sa saison', () => {
    const debloque = naitre({ prenom: 'Lou', sexe: 'fille' }, 1, undefined, { petitsBonheurs: ['premierFlocon'] });
    const nesEn = ['2026-01-10', '2026-04-10', '2026-07-10', '2026-10-10'].map((date) =>
      aSeptMois({ ...debloque, naissance: { ...debloque.naissance, date } }),
    );
    const enHiver = nesEn.find((etat) => saisonDuBebe(etat) === 'hiver')!;
    const enEte = nesEn.find((etat) => saisonDuBebe(etat) === 'ete')!;

    expect(tires(enHiver)).toContain('premierFlocon');
    expect(tires(enEte)).not.toContain('premierFlocon');
  });
});
