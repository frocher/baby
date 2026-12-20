import { describe, expect, it } from 'vitest';
import {
  AchatImpossible,
  appliquerSoin,
  choixDuSoin,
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
  const avec = (objets: string[], ageSemaines = 0): EtatPartie => {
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
    const simple = { objet: 'mobileMusical', duree: 15 };
    const bon = { objet: 'culbuto', duree: 15 };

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
    expect(gain(avec(['hochet']), 'jouer', { objet: 'hochet' })).toBeCloseTo(deSonAge);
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
