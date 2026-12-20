import { describe, expect, it } from 'vitest';
import {
  AchatImpossible,
  appliquerSoin,
  changerDeColoris,
  colorisPossible,
  rangementPossible,
  sortiePossible,
  choixDuSoin,
  journeesRestantes,
  estRange,
  possede,
  qualiteDeLEmplacement,
  ranger,
  sortir,
  METEOS,
  ouvrir,
  tenueAdaptee,
  type MomentLocal,
  COLORIS_DE_TENUE,
  TENUES,
  tenuePortee,
  type Meteo,
  tropPetite,
  DOUDOUS,
  soinSansOption,
  tirerLeDoudouPrefere,
  epanouissementTotal,
  soinPossible,
  type OptionsDeSoin,
  type SoinId,
  achatPossible,
  acheter,
  enVente,
  JOUETS_ET_LIVRES,
  naitre,
  prix,
  type Deblocage,
  type EtatPartie,
  type JouetOuLivre,
  type JouetOuLivreId,
  type Stade,
  SAISONS,
  type DoudouId,
  type ObjetId,
} from './index';

const STADES: readonly Stade[] = ['0-6', '6-12', '12-18', '18-36'];
/** Premier âge (en semaines) de chaque Stade. */
const DEBUT_DU_STADE: Record<Stade, number> = { '0-6': 0, '6-12': 26, '12-18': 52, '18-36': 78 };

const riche = (ageSemaines = 0, deblocages: Deblocage[] = []): EtatPartie => {
  const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
  return { ...etat, sous: 100_000, deblocages, bebe: { ...etat.bebe, ageSemaines } };
};
const TOUS_LES_DEBLOCAGES: Deblocage[] = ['jouetsASaisir', 'exploration', 'comptines', 'dessin', 'histoireLongue'];
const catalogue = Object.entries(JOUETS_ET_LIVRES) as [JouetOuLivreId, JouetOuLivre][];
const duStade = (stade: Stade, famille: 'jouet' | 'livre') =>
  catalogue.filter(([, objet]) => objet.stade === stade && objet.famille === famille).map(([id]) => id);

describe('Jouets et livres', () => {
  it.each(STADES)('6 jouets et 4 livres au Stade %s', (stade) => {
    expect(duStade(stade, 'jouet')).toHaveLength(6);
    expect(duStade(stade, 'livre')).toHaveLength(4);
  });

  it('chaque objet a sa Qualité et un Domaine principal : motricité ou curiosité pour un jouet, langage ou curiosité pour un livre', () => {
    for (const [, objet] of catalogue) {
      expect(['simple', 'bon', 'super']).toContain(objet.qualite);
      const domaines = objet.famille === 'jouet' && objet.deblocage !== 'dessin' ? ['motricite', 'curiosite'] : ['langage', 'curiosite'];
      expect(domaines).toContain(objet.domaine);
    }
  });

  it('le nouveau-né trouve en Boutique les 6 jouets et 4 livres du Stade 0-6, pas ceux des Stades suivants', () => {
    const etat = riche();
    const enRayon = catalogue.filter(([id]) => enVente(etat, id)).map(([id]) => id);

    expect(enRayon.sort()).toEqual([...duStade('0-6', 'jouet'), ...duStade('0-6', 'livre')].sort());
  });

  it.each([
    ['6-12', 'jouetsASaisir', 3],
    ['6-12', 'exploration', 3],
    ['6-12', 'comptines', 4],
    ['18-36', 'dessin', 6],
    ['18-36', 'histoireLongue', 4],
  ] as const)('au Stade %s, %s arrive avec sa Première fois (%i objets)', (stade, deblocage, nombre) => {
    const avec = catalogue.filter(([, objet]) => objet.deblocage === deblocage).map(([id]) => id);

    expect(avec).toHaveLength(nombre);
    for (const id of avec) {
      expect(JOUETS_ET_LIVRES[id].stade).toBe(stade);
      expect(enVente(riche(DEBUT_DU_STADE[stade]), id)).toBe(false);
      expect(enVente(riche(DEBUT_DU_STADE[stade], [deblocage]), id)).toBe(true);
    }
  });

  it('les jouets et livres 12-18 arrivent avec leur Stade, sans Première fois', () => {
    for (const id of [...duStade('12-18', 'jouet'), ...duStade('12-18', 'livre')]) {
      expect(enVente(riche(DEBUT_DU_STADE['12-18'] - 1, TOUS_LES_DEBLOCAGES), id)).toBe(false);
      expect(enVente(riche(DEBUT_DU_STADE['12-18']), id)).toBe(true);
    }
  });

  it('un objet d\'un Stade passé reste en vente', () => {
    const [hochet] = duStade('0-6', 'jouet');

    expect(enVente(riche(DEBUT_DU_STADE['18-36']), hochet!)).toBe(true);
  });

  it('chaque objet est unique : acheté une fois, il est possédé et ne se rachète pas', () => {
    const [jouet] = duStade('0-6', 'jouet');
    const apres = acheter(riche(), jouet!);

    expect(apres.objets).toContain(jouet);
    expect(achatPossible(apres, jouet!)).toBe(false);
    expect(() => acheter(apres, jouet!)).toThrow(AchatImpossible);
  });

  it('le prix suit la Qualité : environ 1 Allocation en simple, 2 à 3 en bon, 5 en super', () => {
    const parQualite = (qualite: string) => catalogue.find(([, o]) => o.qualite === qualite && o.stade === '0-6')![0];

    expect(prix(riche(), parQualite('simple'))).toBe(100);
    expect(prix(riche(), parQualite('bon'))).toBe(250);
    expect(prix(riche(), parQualite('super'))).toBe(500);
  });
});

describe('Jouer et Histoire avec un objet', () => {
  /** Lou, aux Jauges à 80 %, possède ces objets. */
  const avec = (objets: ObjetId[], ageSemaines = 0): EtatPartie => {
    const etat = riche(ageSemaines);
    return {
      ...etat,
      objets: [...etat.objets, ...objets],
      jauges: { energie: 80, satiete: 80, proprete: 80, amusement: 80 },
    };
  };
  const apres = (etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin) => appliquerSoin(etat, soin, options).etat.epanouissement;
  const gain = (etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin) =>
    epanouissementTotal(apres(etat, soin, options)) - epanouissementTotal(etat.epanouissement);

  it('Jouer propose les jouets possédés, Histoire les livres possédés', () => {
    const etat = avec(['hochet', 'culbuto', 'livreSonore']);

    expect(choixDuSoin(etat, 'jouer').objets).toEqual(['hochet', 'culbuto']);
    expect(choixDuSoin(etat, 'histoire').objets).toEqual(['livreSonore']);
    expect(choixDuSoin(etat, 'calin').objets).toEqual([]);
  });

  it('on ne joue qu\'avec un jouet possédé, on ne lit qu\'un livre', () => {
    const etat = avec(['hochet', 'livreSonore']);

    expect(soinPossible(etat, 'jouer', { objet: 'hochet' })).toBe(true);
    expect(soinPossible(etat, 'jouer', { objet: 'culbuto' })).toBe(false);
    expect(soinPossible(etat, 'jouer', { objet: 'livreSonore' })).toBe(false);
    expect(soinPossible(etat, 'histoire', { objet: 'livreSonore' })).toBe(true);
  });

  it('sans rien, Jouer et Histoire restent possibles mais rapportent moins qu\'avec un objet simple', () => {
    const etat = avec(['hochet', 'livreDeBain']);

    expect(soinPossible(etat, 'jouer')).toBe(true);
    expect(gain(etat, 'jouer', { objet: 'hochet' })).toBeGreaterThan(gain(etat, 'jouer'));
    expect(gain(etat, 'histoire', { objet: 'livreDeBain' })).toBeGreaterThan(gain(etat, 'histoire'));
  });

  it('la Qualité joue sur le gain, pas sur la durée', () => {
    const etat = avec(['mobileMusical', 'culbuto']);
    const simple: OptionsDeSoin = { objet: 'mobileMusical', duree: 15 };
    const bon: OptionsDeSoin = { objet: 'culbuto', duree: 15 };

    expect(gain(etat, 'jouer', bon)).toBeGreaterThan(gain(etat, 'jouer', simple));
    expect(appliquerSoin(etat, 'jouer', bon).etat.journee.minute).toBe(appliquerSoin(etat, 'jouer', simple).etat.journee.minute);
  });

  it('le Domaine principal de l\'objet progresse davantage', () => {
    const etat = avec(['hochet', 'mobileMusical']);
    const moteur = apres(etat, 'jouer', { objet: 'hochet' });
    const curieux = apres(etat, 'jouer', { objet: 'mobileMusical' });

    expect(moteur.motricite).toBeGreaterThan(curieux.motricite);
    expect(curieux.curiosite).toBeGreaterThan(moteur.curiosite);
  });

  it('un objet d\'un Stade passé rapporte un peu moins', () => {
    // Le hochet (0-6) et la balle sensorielle (6-12) : simples, motricité.
    const etat = avec(['hochet', 'balleSensorielle'], 26);
    const ancien = gain(etat, 'jouer', { objet: 'hochet' });
    const deSonAge = gain(etat, 'jouer', { objet: 'balleSensorielle' });

    expect(ancien).toBeLessThan(deSonAge);
    expect(ancien).toBeGreaterThan(deSonAge / 2);
    // À 0-6 mois, le hochet rapporte autant que la balle sensorielle.
    const nouveauNe = avec(['hochet', 'balleSensorielle']);
    expect(gain(nouveauNe, 'jouer', { objet: 'hochet' })).toBeCloseTo(gain(nouveauNe, 'jouer', { objet: 'balleSensorielle' }));
  });

  it('la Lassitude s\'applique par objet', () => {
    let etat = avec(['hochet', 'miroirDEveil']);
    etat = appliquerSoin(etat, 'jouer', { objet: 'hochet' }).etat;
    etat = appliquerSoin(etat, 'jouer', { objet: 'hochet' }).etat;
    etat = { ...etat, jauges: { energie: 80, satiete: 80, proprete: 80, amusement: 80 } };

    // Deux jouets simples de motricité et de curiosité : le gain total est le même à neuf.
    expect(gain(etat, 'jouer', { objet: 'hochet' })).toBeLessThan(gain(etat, 'jouer', { objet: 'miroirDEveil' }) * 0.6);
  });
});

describe('Doudous', () => {
  const avecDoudous = (...doudous: DoudouId[]): EtatPartie => {
    const etat = riche();
    return { ...etat, objets: [...etat.objets.filter((o) => !(DOUDOUS as readonly string[]).includes(o)), ...doudous] };
  };
  const amusementApres = (etat: EtatPartie, soin: SoinId, options?: OptionsDeSoin) =>
    appliquerSoin(etat, soin, options).etat.jauges.amusement;

  it('8 doudous, en vente dès la Naissance, au même prix modeste et sans Qualité', () => {
    expect(DOUDOUS).toHaveLength(8);
    const prixDesDoudous = new Set(DOUDOUS.map((d) => prix(riche(), d)));
    expect(prixDesDoudous.size).toBe(1);
    expect([...prixDesDoudous][0]).toBeLessThan(100);
    for (const d of DOUDOUS) expect(enVente(riche(), d)).toBe(true);
  });

  it('le Trousseau offre un doudou, qui est le Doudou préféré du Bébé, encore caché au Parent', () => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
    const doudous = etat.objets.filter((o) => (DOUDOUS as readonly string[]).includes(o));

    expect(doudous).toHaveLength(1);
    expect(etat.doudouPrefere).toBe(doudous[0]);
    expect(etat.doudouPrefereDecouvert).toBeNull();
    expect(naitre({ prenom: 'Noé', sexe: 'garcon' }, 42, undefined, { trousseau: false }).doudouPrefere).toBeNull();
  });

  it('le Doudou préféré est tiré au hasard parmi les doudous possédés', () => {
    const tires = new Set(
      Array.from({ length: 30 }, (_, graine) => tirerLeDoudouPrefere(['doudouLapin', 'doudouOurs', 'doudouGirafe'], graine)[0]),
    );

    expect([...tires].sort()).toEqual(['doudouGirafe', 'doudouLapin', 'doudouOurs']);
    expect(tirerLeDoudouPrefere(['hochet'], 1)[0]).toBeNull();
  });

  it('tant qu\'il est caché, acheter un doudou élargit la recherche : le nouveau a sa chance d\'être le préféré', () => {
    const lou = { ...naitre({ prenom: 'Lou', sexe: 'fille' }, 42), sous: 1000 };
    const prefere = (hasard: number, ...achats: DoudouId[]) =>
      achats.reduce((etat, doudou) => acheter(etat, doudou), { ...lou, hasard } as EtatPartie).doudouPrefere;
    const parties = Array.from({ length: 300 }, (_, hasard) => hasard);
    const part = (valeurs: (string | null)[], doudou: string) => valeurs.filter((v) => v === doudou).length / valeurs.length;

    // Un doudou de plus : le Trousseau et le nouveau, une chance sur deux chacun.
    const avecUn = parties.map((h) => prefere(h, 'doudouOurs'));
    expect(part(avecUn, 'doudouOurs')).toBeGreaterThan(0.4);
    expect(part(avecUn, 'doudouOurs')).toBeLessThan(0.6);
    // Deux de plus : une chance sur trois chacun.
    const avecDeux = parties.map((h) => prefere(h, 'doudouOurs', 'doudouChat'));
    for (const doudou of ['doudouLapin', 'doudouOurs', 'doudouChat']) {
      expect(part(avecDeux, doudou)).toBeGreaterThan(0.25);
      expect(part(avecDeux, doudou)).toBeLessThan(0.42);
    }
    // Acheter ne fait pas avancer le hasard de la partie.
    expect(acheter(lou, 'doudouOurs').hasard).toBe(lou.hasard);
  });

  it('une fois découvert, le Doudou préféré ne change plus', () => {
    const lou = { ...naitre({ prenom: 'Lou', sexe: 'fille' }, 42), sous: 1000 };
    const decouvert: EtatPartie = { ...lou, doudouPrefereDecouvert: lou.doudouPrefere };

    for (let hasard = 0; hasard < 50; hasard++) {
      expect(acheter({ ...decouvert, hasard }, 'doudouOurs').doudouPrefere).toBe(lou.doudouPrefere);
    }
  });

  it('sans Doudou préféré, le premier doudou acheté le devient', () => {
    const sansDoudou = { ...naitre({ prenom: 'Noé', sexe: 'garcon' }, 42, undefined, { trousseau: false }), sous: 1000 };
    expect(acheter(sansDoudou, 'doudouOurs').doudouPrefere).toBe('doudouOurs');
  });

  it('le Câlin et la Sieste proposent les doudous possédés', () => {
    const etat = avecDoudous('doudouLapin', 'doudouOurs');

    expect(choixDuSoin(etat, 'calin').doudous).toEqual(['doudouLapin', 'doudouOurs']);
    expect(choixDuSoin(etat, 'sieste').doudous).toEqual(['doudouLapin', 'doudouOurs']);
    expect(choixDuSoin(etat, 'jouer').doudous).toEqual([]);
    expect(soinPossible(etat, 'calin', { doudou: 'doudouChat' })).toBe(false);
  });

  it('avec un seul doudou, le Câlin se fait d\'un toucher et le prend d\'office', () => {
    expect(soinSansOption(avecDoudous('doudouLapin'), 'calin')).toBe(true);
    expect(soinSansOption(avecDoudous('doudouLapin', 'doudouOurs'), 'calin')).toBe(false);
  });

  it.each(['calin', 'sieste'] as const)('%s avec le Doudou préféré donne un petit bonus d\'amusement, pas avec un autre', (soin) => {
    const etat: EtatPartie = { ...avecDoudous('doudouLapin', 'doudouOurs'), doudouPrefere: 'doudouOurs' };
    const sansDoudou = amusementApres({ ...etat, objets: [] }, soin);

    expect(amusementApres(etat, soin, { doudou: 'doudouLapin' })).toBe(sansDoudou);
    expect(amusementApres(etat, soin, { doudou: 'doudouOurs' })).toBeGreaterThan(sansDoudou);
    expect(amusementApres(etat, soin, { doudou: 'doudouOurs' })).toBeLessThanOrEqual(sansDoudou + 10);
  });

  it('la Case garde le doudou du Câlin', () => {
    const etat = avecDoudous('doudouLapin', 'doudouOurs');

    expect(appliquerSoin(etat, 'calin', { doudou: 'doudouOurs' }).cases[0]?.objet).toBe('doudouOurs');
    expect(appliquerSoin(avecDoudous('doudouLapin'), 'calin').cases[0]?.objet).toBe('doudouLapin');
  });
});

describe('Tenues et Coloris', () => {
  const aAge = (etat: EtatPartie, ageSemaines: number): EtatPartie => ({ ...etat, bebe: { ...etat.bebe, ageSemaines } });

  it('une tenue par saison et par Stade, sans Qualité', () => {
    expect(TENUES).toHaveLength(16);
    expect(TENUES).toContain('tenue-hiver-12-18');
  });

  it('seules les tenues du Stade du Bébé sont en vente', () => {
    const etat = riche(DEBUT_DU_STADE['6-12']);

    expect(enVente(etat, 'tenue-ete-6-12')).toBe(true);
    expect(enVente(etat, 'tenue-ete-12-18')).toBe(false);
    expect(enVente(etat, 'tenue-ete-0-6')).toBe(false);
  });

  it('une tenue d\'un Stade passé est « trop petite »', () => {
    expect(tropPetite(riche(DEBUT_DU_STADE['6-12']), 'tenue-ete-0-6')).toBe(true);
    expect(tropPetite(riche(DEBUT_DU_STADE['6-12']), 'tenue-ete-6-12')).toBe(false);
  });

  it('le Trousseau offre une tenue par saison pour le Stade 0-6, chacune avec son Coloris', () => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

    for (const saison of SAISONS) {
      expect(etat.objets).toContain(`tenue-${saison}-0-6`);
      expect(COLORIS_DE_TENUE).toContain(etat.coloris[`tenue-${saison}-0-6`]);
    }
  });

  it('le Coloris se choisit à l\'achat', () => {
    const etat = acheter(riche(DEBUT_DU_STADE['6-12']), 'tenue-hiver-6-12', { coloris: 'coquelicot' });

    expect(etat.objets).toContain('tenue-hiver-6-12');
    expect(etat.coloris['tenue-hiver-6-12']).toBe('coquelicot');
  });

  it('et se change gratuitement à tout moment, pour une tenue possédée', () => {
    const etat = riche();
    const apres = changerDeColoris(etat, 'tenue-ete-0-6', 'lavande');

    expect(apres.coloris['tenue-ete-0-6']).toBe('lavande');
    expect(apres.sous).toBe(etat.sous);
    expect(apres.journee.minute).toBe(etat.journee.minute);
    expect(colorisPossible(etat, 'tenue-ete-0-6', 'lavande')).toBe(true);
    expect(colorisPossible(etat, 'tenue-ete-6-12', 'lavande')).toBe(false);
    expect(colorisPossible(etat, 'tenue-ete-0-6', 'prune')).toBe(false);
    expect(() => changerDeColoris(etat, 'tenue-ete-6-12', 'lavande')).toThrow();
  });

  it('les chaussures de marche arrivent avec « Premiers pas »', () => {
    expect(enVente(riche(DEBUT_DU_STADE['12-18']), 'chaussuresDeMarche')).toBe(false);
    expect(enVente(riche(DEBUT_DU_STADE['12-18'], ['chaussuresDeMarche']), 'chaussuresDeMarche')).toBe(true);
  });

  it('le Bébé porte la tenue de la saison s\'il l\'a, sinon une autre tenue à sa taille', () => {
    const etat = { ...riche(), naissance: { ...riche().naissance, date: '2026-07-01' } };

    expect(tenuePortee(etat)).toBe('tenue-ete-0-6');
    expect(tenuePortee({ ...etat, objets: ['tenue-hiver-0-6'] })).toBe('tenue-hiver-0-6');
    expect(tenuePortee(aAge(etat, DEBUT_DU_STADE['6-12']))).toBeUndefined();
  });
});

describe('Météo', () => {
  const le = (jour: number): MomentLocal => ({ annee: 2026, mois: 7, jour, heure: 9, minute: 0 });
  const neLe = (date: string, graine = 42): EtatPartie => naitre({ prenom: 'Lou', sexe: 'fille' }, graine, date);
  const meteosDeLaSaison = (date: string) =>
    new Set(Array.from({ length: 40 }, (_, graine) => ouvrir(neLe(date, graine), le(1)).journee.meteo));

  it('chaque Journée a sa Météo, tirée à son ouverture', () => {
    expect(neLe('2026-07-01').journee.meteo).toBeNull();
    expect(METEOS).toContain(ouvrir(neLe('2026-07-01'), le(1)).journee.meteo);
  });

  it('elle suit la saison du Bébé : jamais de neige en été, de la neige en hiver', () => {
    expect(meteosDeLaSaison('2026-07-01').has('neige')).toBe(false);
    expect(meteosDeLaSaison('2026-01-10').has('neige')).toBe(true);
  });

  it('elle change d\'une Journée à l\'autre et se garde dans la sauvegarde', () => {
    let etat = ouvrir(neLe('2026-04-01'), le(1));
    const meteos = new Set<string | null>();
    for (let jour = 2; jour <= 12; jour++) {
      etat = ouvrir(appliquerSoin(etat, 'coucher').etat, le(jour));
      meteos.add(etat.journee.meteo);
      expect(ouvrir(etat, le(jour)).journee.meteo).toBe(etat.journee.meteo);
    }
    expect(meteos.size).toBeGreaterThan(1);
  });
});

describe('Balade et tenue', () => {
  /** Lou, née en juillet : c'est l'été. */
  const enEte = (objets: ObjetId[]): EtatPartie => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42, '2026-07-01');
    return { ...etat, objets, jauges: { energie: 80, satiete: 80, proprete: 80, amusement: 60 } };
  };
  const balade = (etat: EtatPartie) => appliquerSoin(etat, 'balade').etat;
  const gain = (etat: EtatPartie) => epanouissementTotal(balade(etat).epanouissement);

  it('une tenue adaptée à la saison rend la Balade plus profitable', () => {
    expect(tenueAdaptee(enEte(['tenue-ete-0-6']))).toBe(true);
    expect(gain(enEte(['tenue-ete-0-6']))).toBeGreaterThan(gain(enEte(['tenue-hiver-0-6'])));
  });

  it('la tenue adaptée suit la Météo du jour : sous la pluie d\'été, il faut la tenue d\'automne', () => {
    const sous = (etat: EtatPartie, meteo: Meteo): EtatPartie => ({ ...etat, journee: { ...etat.journee, meteo } });

    expect(tenueAdaptee(sous(enEte(['tenue-ete-0-6']), 'soleil'))).toBe(true);
    expect(tenueAdaptee(sous(enEte(['tenue-ete-0-6']), 'pluie'))).toBe(false);
    expect(tenueAdaptee(sous(enEte(['tenue-automne-0-6']), 'pluie'))).toBe(true);
    // Le Bébé porte la tenue adaptée, s'il l'a.
    expect(tenuePortee(sous(enEte(['tenue-ete-0-6', 'tenue-automne-0-6']), 'pluie'))).toBe('tenue-automne-0-6');
    expect(tenuePortee(sous(enEte(['tenue-ete-0-6', 'tenue-automne-0-6']), 'soleil'))).toBe('tenue-ete-0-6');
  });

  it('une tenue inadaptée coûte un peu d\'amusement, sans plus', () => {
    const adaptee = balade(enEte(['tenue-ete-0-6'])).jauges;
    const inadaptee = balade(enEte(['tenue-hiver-0-6'])).jauges;

    expect(inadaptee.amusement).toBeLessThan(adaptee.amusement);
    expect(inadaptee.amusement).toBeGreaterThanOrEqual(adaptee.amusement - 10);
    expect({ ...inadaptee, amusement: 0 }).toEqual({ ...adaptee, amusement: 0 });
  });

  /** Après « Premiers pas » : la marche en balade et les chaussures. */
  const marcheur = (etat: EtatPartie): EtatPartie => ({ ...etat, deblocages: ['marcheEnBalade', 'chaussuresDeMarche'] });

  it('après « Premiers pas », le Bébé marche en balade : la motricité y gagne', () => {
    const motricite = (etat: EtatPartie) => balade(etat).epanouissement.motricite;
    expect(motricite(marcheur(enEte(['tenue-ete-0-6'])))).toBeGreaterThan(motricite(enEte(['tenue-ete-0-6'])));
  });

  it('les chaussures de marche donnent un bonus à la Balade, une fois « Premiers pas » vécus', () => {
    expect(gain(marcheur(enEte(['tenue-ete-0-6', 'chaussuresDeMarche'])))).toBeGreaterThan(gain(marcheur(enEte(['tenue-ete-0-6']))));
    // Héritées d'un aîné, elles attendent les premiers pas.
    expect(gain(enEte(['tenue-ete-0-6', 'chaussuresDeMarche']))).toBe(gain(enEte(['tenue-ete-0-6'])));
  });
});

describe('Ranger un objet', () => {
  const lou = (): EtatPartie => {
    const etat = riche();
    return { ...etat, objets: [...etat.objets, 'hochet', 'culbuto', 'doudouOurs', 'berceauCododo'] };
  };

  it('un objet rangé reste possédé : il ne se rachète pas, et on peut le ressortir', () => {
    const etat = lou();
    const range = ranger(etat, 'culbuto');

    expect(estRange(range, 'culbuto')).toBe(true);
    expect(possede(range, 'culbuto')).toBe(true);
    expect(achatPossible(range, 'culbuto')).toBe(false);
    expect(range.sous).toBe(etat.sous);
    expect(range.journee.minute).toBe(etat.journee.minute);
    expect(estRange(sortir(range, 'culbuto'), 'culbuto')).toBe(false);
  });

  it('un jouet ou un doudou rangé n\'est plus proposé', () => {
    const etat = ranger(ranger(lou(), 'culbuto'), 'doudouOurs');

    expect(choixDuSoin(etat, 'jouer').objets).toEqual(['hochet']);
    expect(soinPossible(etat, 'jouer', { objet: 'culbuto' })).toBe(false);
    expect(choixDuSoin(etat, 'calin').doudous).toEqual(['doudouLapin']);
  });

  it('l\'équipement rangé n\'est plus utilisé', () => {
    expect(qualiteDeLEmplacement(lou(), 'couchage')).toBe('super');
    expect(qualiteDeLEmplacement(ranger(lou(), 'berceauCododo'), 'couchage')).toBe('simple');
  });

  it('une tenue rangée n\'est plus portée', () => {
    const etat = { ...lou(), naissance: { ...lou().naissance, date: '2026-07-01' } };

    expect(tenuePortee(ranger(etat, 'tenue-ete-0-6'))).not.toBe('tenue-ete-0-6');
  });

  it('on ne range que ce qu\'on possède, on ne ressort que ce qui est rangé', () => {
    expect(rangementPossible(lou(), 'culbuto')).toBe(true);
    expect(rangementPossible(lou(), 'toboggan')).toBe(false);
    expect(() => ranger(lou(), 'toboggan')).toThrow();
    expect(sortiePossible(lou(), 'culbuto')).toBe(false);
    expect(sortiePossible(ranger(lou(), 'culbuto'), 'culbuto')).toBe(true);
    expect(() => sortir(lou(), 'culbuto')).toThrow();
  });
});

describe('Culottes (« Propre le jour »)', () => {
  const grand = (deblocages: Deblocage[]): EtatPartie => {
    const etat = riche(DEBUT_DU_STADE['18-36'] + 40, deblocages);
    return { ...etat, stock: { ...etat.stock, couches: 5, culottes: 5 } };
  };

  it('remplacent les couches en Boutique', () => {
    expect(enVente(grand([]), 'couches')).toBe(true);
    expect(enVente(grand([]), 'culottes')).toBe(false);
    expect(enVente(grand(['culottes']), 'couches')).toBe(false);
    expect(enVente(grand(['culottes']), 'culottes')).toBe(true);
    expect(journeesRestantes(grand(['culottes']), 'couches')).toBeUndefined();
  });

  it('Changer utilise une culotte au lieu d\'une couche', () => {
    const apres = appliquerSoin(grand(['culottes']), 'changer').etat;

    expect(apres.stock).toMatchObject({ couches: 5, culottes: 4 });
    expect(soinPossible({ ...grand(['culottes']), stock: { ...grand([]).stock, culottes: 0 } }, 'changer')).toBe(false);
  });
});
