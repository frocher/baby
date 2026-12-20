import { describe, expect, it } from 'vitest';
import {
  appliquerSoin,
  bienEtre,
  choixDuSoin,
  epanouissementTotal,
  expressionDuBebe,
  naitre,
  ouvrir,
  SOINS_DISPONIBLES,
  soinPossible,
  soinSansOption,
  type Aliment,
  type EtatPartie,
  type Jauges,
  type MomentLocal,
  type OptionsDeSoin,
  type SoinId,
} from './index';

/** Un nouveau-né aux placards pleins : ces tests mesurent les gains, pas le stock. */
const nouveauNe = (): EtatPartie => ({
  ...naitre({ prenom: 'Lou', sexe: 'fille' }, 42),
  deblocages: ['pot'],
  objets: ['mobileMusical', 'miroirDEveil', 'imagierEnTissu', 'livreDeBain'],
  stock: { couches: 50, lait: 50, legumes: 50, fruits: 50, feculents: 50, laitages: 50, toilette: 50, culottes: 50 },
});
const avecJauges = (jauges: Partial<Jauges>, etat = nouveauNe()): EtatPartie => ({
  ...etat,
  jauges: { ...etat.jauges, ...jauges },
});
const partout = (valeur: number): Jauges => ({ energie: valeur, satiete: valeur, proprete: valeur, amusement: valeur });
/** Épanouissement total gagné par un Soin. */
const gain = (etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin) =>
  epanouissementTotal(appliquerSoin(etat, soin, options).etat.epanouissement) - epanouissementTotal(etat.epanouissement);

describe('Bien-être', () => {
  it('est la moyenne des 4 Jauges', () => {
    expect(bienEtre({ energie: 100, satiete: 50, proprete: 30, amusement: 0 })).toBe(45);
  });
});

describe('Épanouissement', () => {
  it('commence à zéro dans les 5 Domaines', () => {
    expect(nouveauNe().epanouissement).toEqual({
      alimentation: 0,
      hygiene: 0,
      curiosite: 0,
      langage: 0,
      motricite: 0,
    });
  });

  it('a pour total la somme des 5 Domaines', () => {
    expect(epanouissementTotal({ alimentation: 1, hygiene: 2, curiosite: 3, langage: 4, motricite: 5 })).toBe(15);
  });

  it.each(SOINS_DISPONIBLES)('%s fait monter un ou deux Domaines', (soin) => {
    const avant = nouveauNe();
    const apres = appliquerSoin(avant, soin).etat.epanouissement;

    const montes = Object.entries(apres).filter(([domaine, valeur]) => valeur > avant.epanouissement[domaine as keyof typeof apres]);
    expect(montes.length).toBeGreaterThanOrEqual(1);
    expect(montes.length).toBeLessThanOrEqual(2);
  });

  it('Nourrir fait monter l\'alimentation, Changer l\'hygiène', () => {
    expect(appliquerSoin(nouveauNe(), 'nourrir').etat.epanouissement.alimentation).toBeGreaterThan(0);
    expect(appliquerSoin(nouveauNe(), 'changer').etat.epanouissement.hygiene).toBeGreaterThan(0);
  });

  it('est multiplié par le Bien-être', () => {
    const heureux = gain(avecJauges(partout(90)), 'calin');
    const moyen = gain(avecJauges(partout(60)), 'calin');
    const morose = gain(avecJauges(partout(30)), 'calin');

    expect(heureux).toBeGreaterThan(moyen);
    expect(moyen).toBeGreaterThan(morose);
    expect(morose).toBeGreaterThan(0);
  });

  it('une Jauge à 0 % freine fortement l\'Épanouissement, sans rien retirer', () => {
    const bas = gain(avecJauges({ ...partout(70), proprete: 40 }), 'calin');
    const vide = gain(avecJauges({ ...partout(70), proprete: 0 }), 'calin');

    expect(vide).toBeGreaterThan(0);
    expect(vide).toBeLessThanOrEqual(bas / 2);
  });

  it("une Jauge presque vide freine déjà l'Épanouissement, de plus en plus fort jusqu'à 0 %", () => {
    const gainAvecLaPropreteA = (valeur: number) => gain(avecJauges({ ...partout(70), proprete: valeur }), 'calin');

    expect(gainAvecLaPropreteA(20)).toBeLessThan(gainAvecLaPropreteA(40) * 0.85);
    expect(gainAvecLaPropreteA(10)).toBeLessThan(gainAvecLaPropreteA(20) * 0.85);
    expect(gainAvecLaPropreteA(0)).toBeLessThan(gainAvecLaPropreteA(10));
  });

  it("jouer une heure rapporte autant que quatre jeux d'un quart d'heure : enchaîner des Soins courts n'est pas plus rentable", () => {
    const etat = avecJauges(partout(70));
    const unQuartDHeure = gain(etat, 'jouer', { duree: 15, objet: 'mobileMusical' });
    const uneHeure = gain(etat, 'jouer', { duree: 60, objet: 'mobileMusical' });

    expect(uneHeure).toBeGreaterThan(3.5 * unQuartDHeure);
  });

  it('un Domaine très développé progresse plus lentement', () => {
    const debutant = nouveauNe();
    const avance: EtatPartie = { ...debutant, epanouissement: { ...debutant.epanouissement, alimentation: 2000 } };

    expect(gain(avance, 'nourrir')).toBeLessThan(gain(debutant, 'nourrir') * 0.75);
  });

  it.each([
    ['changer', 'proprete'],
    ['pot', 'proprete'],
    ['bain', 'proprete'],
    ['nourrir', 'satiete'],
  ] as const)('%s ne fait progresser qu\'à la mesure du besoin : un Bébé déjà comblé n\'apprend rien', (soin, jauge) => {
    const gainDuDomaine = (valeur: number) => {
      const etat = avecJauges({ ...partout(70), [jauge]: valeur });
      const apres = appliquerSoin(etat, soin).etat.epanouissement;
      const domaine = jauge === 'satiete' ? 'alimentation' : 'hygiene';
      return apres[domaine] - etat.epanouissement[domaine];
    };

    expect(gainDuDomaine(85)).toBeLessThan(gainDuDomaine(20) / 2);
    expect(gainDuDomaine(100)).toBe(0);
  });

  it('jouer plus longtemps fait gagner plus, mais moins que proportionnellement', () => {
    const courte = gain(nouveauNe(), 'jouer', { duree: 15 });
    const longue = gain(nouveauNe(), 'jouer', { duree: 60 });

    expect(longue).toBeGreaterThan(courte);
    expect(longue).toBeLessThan(courte * 4);
  });
});

describe('Lassitude', () => {
  /** Tolérance des calculs en virgule flottante. */
  const ARRONDI = 1e-9;
  /** Gain d'un Soin après une suite de Soins, comparé au même Soin avec un objet tout neuf. */
  const apres = (soins: [SoinId, OptionsDeSoin][]) =>
    soins.reduce((etat, [soin, options]) => appliquerSoin(etat, soin, options).etat, avecJauges(partout(80)));

  it('la 3ᵉ utilisation du même jouet dans la Journée rapporte au plus la moitié du gain', () => {
    const etat = apres([
      ['jouer', { objet: 'miroirDEveil' }],
      ['jouer', { objet: 'miroirDEveil' }],
    ]);

    expect(gain(etat, 'jouer', { objet: 'miroirDEveil' })).toBeLessThanOrEqual(gain(etat, 'jouer', { objet: 'mobileMusical' }) / 2 + ARRONDI);
  });

  it('la 2ᵉ utilisation rapporte encore le plein gain', () => {
    const etat = apres([['jouer', { objet: 'miroirDEveil' }]]);

    expect(gain(etat, 'jouer', { objet: 'miroirDEveil' })).toBeCloseTo(gain(etat, 'jouer', { objet: 'mobileMusical' }));
  });

  it('vaut aussi pour les livres', () => {
    const etat = apres([
      ['histoire', { objet: 'imagierEnTissu' }],
      ['histoire', { objet: 'imagierEnTissu' }],
    ]);

    expect(gain(etat, 'histoire', { objet: 'imagierEnTissu' })).toBeLessThanOrEqual(
      gain(etat, 'histoire', { objet: 'livreDeBain' }) / 2 + ARRONDI,
    );
  });

  describe('au fil des Journées', () => {
    const jour = (n: number): MomentLocal => ({ annee: 2026, mois: 12, jour: n, heure: 9, minute: 0 });
    /** Lou joue 3 fois avec le miroir d'éveil le 1ᵉʳ jour, puis la partie est rouverte `nuits` jours plus tard. */
    const apresNuits = (nuits: number) => {
      let etat = ouvrir(avecJauges(partout(80)), jour(1));
      for (let i = 0; i < 3; i++) etat = appliquerSoin(etat, 'jouer', { objet: 'miroirDEveil' }).etat;
      for (let n = 1; n <= nuits; n++) etat = avecJauges(partout(80), ouvrir(etat, jour(1 + n)));
      return appliquerSoin(etat, 'jouer', { objet: 'miroirDEveil' }).etat;
    };

    it('le lendemain, la Lassitude ne s\'est pas encore effacée', () => {
      const etat = apresNuits(1);

      expect(gain(etat, 'jouer', { objet: 'miroirDEveil' })).toBeLessThan(gain(etat, 'jouer', { objet: 'mobileMusical' }));
    });

    it('elle s\'efface en 2 Journées', () => {
      const etat = apresNuits(2);

      expect(gain(etat, 'jouer', { objet: 'miroirDEveil' })).toBeCloseTo(gain(etat, 'jouer', { objet: 'mobileMusical' }));
    });
  });

  it('ne touche pas les Soins sans jouet ni livre', () => {
    const etat = apres([
      ['calin', {}],
      ['calin', {}],
    ]);
    const temoin = avecJauges(etat.jauges, { ...nouveauNe(), epanouissement: etat.epanouissement });

    expect(gain(etat, 'calin')).toBeCloseTo(gain(temoin, 'calin'));
  });
});

describe('Alimentation adaptée à l\'âge', () => {
  const SIX_MOIS = 26;
  const aAge = (ageSemaines: number): EtatPartie => {
    const etat = avecJauges(partout(80));
    return { ...etat, bebe: { ...etat.bebe, ageSemaines } };
  };
  const ayantMange = (etat: EtatPartie, ...aliments: Aliment[]): EtatPartie => ({
    ...etat,
    journee: {
      ...etat.journee,
      journal: aliments.map((aliment) => ({ minute: 480, soin: 'nourrir', bulle: '', voixOff: '', expression: 'content', aliment })),
    },
  });
  const gainEnAlimentation = (etat: EtatPartie, options?: OptionsDeSoin) =>
    appliquerSoin(etat, 'nourrir', options).etat.epanouissement.alimentation - etat.epanouissement.alimentation;

  it('avant 6 mois, Nourrir donne du lait, sans option', () => {
    expect(choixDuSoin(aAge(0), 'nourrir').aliments).toEqual([]);
    expect(soinSansOption(aAge(0), 'nourrir')).toBe(true);
    expect(soinPossible(aAge(0), 'nourrir', { aliment: 'legumes' })).toBe(false);
    expect(appliquerSoin(aAge(0), 'nourrir').cases[0]?.aliment).toBe('lait');
  });

  it('dès 6 mois, le Parent choisit parmi le lait et les 4 catégories d\'aliments', () => {
    expect(choixDuSoin(aAge(SIX_MOIS), 'nourrir').aliments).toEqual(['lait', 'legumes', 'fruits', 'feculents', 'laitages']);
    expect(appliquerSoin(aAge(SIX_MOIS), 'nourrir', { aliment: 'fruits' }).cases[0]?.aliment).toBe('fruits');
  });

  it('respecter les portions du jour donne un bonus en alimentation', () => {
    const dansLesPortions = gainEnAlimentation(aAge(0));
    const auDela = gainEnAlimentation(ayantMange(aAge(0), 'lait', 'lait', 'lait', 'lait', 'lait', 'lait'));

    expect(dansLesPortions).toBeGreaterThan(auDela);
  });

  it('après « Première dent », les aliments en morceaux nourrissent mieux ; le lait ne change pas', () => {
    const avant = aAge(SIX_MOIS);
    const apres: EtatPartie = { ...avant, deblocages: ['morceaux'] };

    expect(gainEnAlimentation(apres, { aliment: 'legumes' })).toBeGreaterThan(gainEnAlimentation(avant, { aliment: 'legumes' }));
    expect(gainEnAlimentation(apres, { aliment: 'lait' })).toBe(gainEnAlimentation(avant, { aliment: 'lait' }));
  });

  it('le bonus suit chaque catégorie séparément', () => {
    const etat = ayantMange(aAge(SIX_MOIS), 'legumes');

    expect(gainEnAlimentation(etat, { aliment: 'fruits' })).toBeGreaterThan(gainEnAlimentation(etat, { aliment: 'legumes' }));
  });
});

describe('Négligence', () => {
  it('un Bébé aux Jauges remplies est content', () => {
    expect(expressionDuBebe(partout(60))).toBe('content');
    expect(appliquerSoin(avecJauges(partout(60)), 'calin').cases[0]?.expression).toBe('content');
  });

  it('faim ou fatigue à 0 % : le Bébé pleure', () => {
    expect(expressionDuBebe({ ...partout(60), satiete: 0 })).toBe('pleurs');
    expect(expressionDuBebe({ ...partout(60), energie: 0 })).toBe('pleurs');
  });

  it('couche sale ou ennui à 0 % : le Bébé est en colère', () => {
    expect(expressionDuBebe({ ...partout(60), proprete: 0 })).toBe('colere');
    expect(appliquerSoin(avecJauges({ ...partout(60), amusement: 0 }), 'changer').cases[0]?.expression).toBe('colere');
  });

  it('aucune autre sanction : les Soins restent possibles et l\'Épanouissement ne baisse jamais', () => {
    const delaisse = avecJauges(partout(0));
    const { etat } = appliquerSoin(delaisse, 'balade');

    expect(soinPossible(delaisse, 'calin')).toBe(true);
    expect(epanouissementTotal(etat.epanouissement)).toBeGreaterThan(0);
  });
});
