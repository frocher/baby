import { describe, expect, it } from 'vitest';
import {
  appliquerSoin,
  bulletinDeRentree,
  cheveuxDisponibles,
  CHEVEUX,
  DOUDOUS,
  naitreDansLaFamille,
  CATALOGUE_DES_CADEAUX,
  deviner,
  estDoudou,
  IDS_DES_CADEAUX,
  mentionDe,
  naitre,
  ouvrir,
  ouvrirUnPaquet,
  PRIME_DE_RENTREE,
  prix,
  PRIME_DU_CADEAU_DE_REMPLACEMENT,
  SEUILS_DES_MENTIONS,
  soinPossible,
  type EtatPartie,
  type MomentLocal,
  type Personnalite,
} from './index';

const le = (jour: number, heure = 9): MomentLocal => ({ annee: 2026, mois: 12, jour, heure, minute: 0 });

/** Un Bébé de l'âge donné (en semaines), sa Journée ouverte le 20 décembre. */
function bebeDe(ageSemaines: number, graine = 7): EtatPartie {
  const ne = naitre({ prenom: 'Lou', sexe: 'fille' }, graine);
  return ouvrir({ ...ne, bebe: { ...ne.bebe, ageSemaines }, mamie: { ...ne.mamie, premiereJournee: false } }, le(20));
}

/** Des Câlins jusqu'à l'heure donnée. */
function calinsJusqua(etat: EtatPartie, minute: number): EtatPartie {
  let courant = etat;
  while (courant.journee.minute < minute) courant = appliquerSoin(courant, 'calin').etat;
  return courant;
}

describe('Rentrée', () => {
  it("est annoncée la veille : la Journée d'avant la dernière s'ouvre sur l'annonce", () => {
    const veille = ouvrir(appliquerSoin(bebeDe(150), 'coucher').etat, le(21));

    expect(veille.bebe.ageSemaines).toBe(152);
    expect(veille.journee.ouverture).toMatchObject({ recitatif: 'rentree.veille.recitatif', scene: 'rentree' });
    expect(veille.rentree).toBeNull();
  });

  it('a lieu au soir de la dernière Journée, à 35 mois et 2 semaines : la scène de Rentrée remplace le Coucher', () => {
    const derniere = ouvrir(appliquerSoin(bebeDe(152), 'coucher').etat, le(21));
    const { etat, cases } = appliquerSoin(derniere, 'coucher');

    expect(cases).toHaveLength(1);
    expect(cases[0]).toMatchObject({ speciale: 'rentree', scene: 'rentree', bulle: expect.stringMatching(/^case\.rentree\.bulle\.[1-3]$/) });
    expect(cases[0]?.soin).toBeUndefined();
    expect(etat.journee.terminee).toBe(true);
    expect(etat.rentree).toEqual({ etape: 'devinette' });
    expect(soinPossible(etat, 'coucher')).toBe(false);
  });

  it('a lieu aussi quand le Bébé de la dernière Journée s\'endort seul à 20 h', () => {
    const { etat, cases } = appliquerSoin(calinsJusqua(bebeDe(154), 19 * 60 + 50), 'calin');

    expect(cases.at(-1)).toMatchObject({ speciale: 'rentree', scene: 'rentree' });
    expect(etat.rentree).toEqual({ etape: 'devinette' });
  });

  it('a lieu au lendemain réel si la dernière Journée est restée en plan, sans nouvelle Journée ni Allocation', () => {
    const enPlan = appliquerSoin(bebeDe(154), 'calin').etat;

    const lendemain = ouvrir(enPlan, le(21));

    expect(lendemain.rentree).toEqual({ etape: 'devinette' });
    expect(lendemain.bebe.ageSemaines).toBe(154);
    expect(lendemain.sous).toBe(enPlan.sous);
    expect(lendemain.journee.journal.at(-1)).toMatchObject({ speciale: 'rentree' });
  });

  it("après la Rentrée, le Bébé ne vieillit plus : aucune Journée ne s'ouvre", () => {
    const partie = appliquerSoin(bebeDe(154), 'coucher').etat;

    expect(ouvrir(partie, le(25))).toBe(partie);
  });
});

/** Un Bébé arrivé à sa Rentrée, avec l'Épanouissement total donné (réparti sur les 5 Domaines). */
function aLaRentree(total: number, graine = 7, avant: Partial<EtatPartie> = {}): EtatPartie {
  const part = total / 5;
  const bebe = { ...bebeDe(154, graine), ...avant };
  const epanoui = { ...bebe, epanouissement: { alimentation: part, hygiene: part, curiosite: part, langage: part, motricite: part } };
  return appliquerSoin(epanoui, 'coucher').etat;
}

const MAUVAISE_DEVINETTE = (vraie: Personnalite): Personnalite => ({ favorise: vraie.freine, freine: vraie.favorise });

describe('Bulletin de Rentrée', () => {
  it('la Mention suit des seuils absolus d\'Épanouissement total, sans niveau dévalorisant', () => {
    expect(mentionDe(0)).toBe('aSonRythme');
    expect(mentionDe(SEUILS_DES_MENTIONS.bienDansSesChaussons)).toBe('bienDansSesChaussons');
    expect(mentionDe(SEUILS_DES_MENTIONS.pleinDeCuriosite)).toBe('pleinDeCuriosite');
    expect(mentionDe(SEUILS_DES_MENTIONS.pretAConquerirLeMonde - 1)).toBe('pleinDeCuriosite');
    expect(mentionDe(SEUILS_DES_MENTIONS.pretAConquerirLeMonde)).toBe('pretAConquerirLeMonde');
  });

  it("n'existe pas avant la devinette : la Personnalité reste cachée", () => {
    const partie = aLaRentree(100);
    expect(bulletinDeRentree(partie)).toBeUndefined();
  });

  it('une bonne devinette (Domaines favorisé et freiné) donne un Cadeau de plus', () => {
    const partie = aLaRentree(0);
    const juste = bulletinDeRentree(deviner(partie, partie.personnalite))!;
    const fausse = bulletinDeRentree(deviner(partie, MAUVAISE_DEVINETTE(partie.personnalite)))!;

    expect(juste.devinee).toBe(true);
    expect(fausse.devinee).toBe(false);
    expect(juste.personnalite).toEqual(partie.personnalite);
    expect(juste.cadeaux).toHaveLength(2);
    expect(fausse.cadeaux).toHaveLength(1);
  });

  it('donne 1 Cadeau de base, +1 par niveau au-dessus d\'« À son rythme », +1 si devinée : de 1 à 5', () => {
    const nombre = (total: number, devine: boolean) => {
      const partie = aLaRentree(total);
      return bulletinDeRentree(deviner(partie, devine ? partie.personnalite : MAUVAISE_DEVINETTE(partie.personnalite)))!.cadeaux.length;
    };
    expect(nombre(0, false)).toBe(1);
    expect(nombre(SEUILS_DES_MENTIONS.bienDansSesChaussons, false)).toBe(2);
    expect(nombre(SEUILS_DES_MENTIONS.pleinDeCuriosite, false)).toBe(3);
    expect(nombre(SEUILS_DES_MENTIONS.pretAConquerirLeMonde, true)).toBe(5);
  });

  it('verse la prime de Rentrée selon la Mention, plus forte pour une meilleure Mention', () => {
    const partie = aLaRentree(SEUILS_DES_MENTIONS.pleinDeCuriosite);
    const apres = deviner(partie, MAUVAISE_DEVINETTE(partie.personnalite));

    expect(bulletinDeRentree(apres)).toMatchObject({ mention: 'pleinDeCuriosite', prime: PRIME_DE_RENTREE.pleinDeCuriosite });
    expect(apres.sous).toBe(partie.sous + PRIME_DE_RENTREE.pleinDeCuriosite);
    expect(PRIME_DE_RENTREE.pretAConquerirLeMonde).toBeGreaterThan(PRIME_DE_RENTREE.pleinDeCuriosite);
    expect(PRIME_DE_RENTREE.pleinDeCuriosite).toBeGreaterThan(PRIME_DE_RENTREE.bienDansSesChaussons);
    expect(PRIME_DE_RENTREE.bienDansSesChaussons).toBeGreaterThan(PRIME_DE_RENTREE.aSonRythme);
  });

  it("garde l'Épanouissement par Domaine et les Premières fois, et le Bébé rejoint la Famille", () => {
    const partie = aLaRentree(5000);
    const apres = deviner(partie, partie.personnalite);

    expect(apres.famille.bebes).toHaveLength(1);
    expect(apres.famille.bebes[0]).toMatchObject({ bebe: partie.bebe, naissance: partie.naissance, premieresFois: partie.premieresFois });
    expect(bulletinDeRentree(apres)?.epanouissement).toEqual(partie.epanouissement);
    expect(apres.rentree).toEqual({ etape: 'bulletin', paquetsOuverts: 0 });
  });

  it('se devine une seule fois', () => {
    const partie = deviner(aLaRentree(0), { favorise: 'langage', freine: 'hygiene' });
    expect(deviner(partie, { favorise: 'curiosite', freine: 'motricite' })).toBe(partie);
  });

  it('les paquets s\'ouvrent un par un', () => {
    const partie = deviner(aLaRentree(SEUILS_DES_MENTIONS.pleinDeCuriosite), { favorise: 'langage', freine: 'hygiene' });
    const un = ouvrirUnPaquet(partie);
    expect(un.rentree).toEqual({ etape: 'bulletin', paquetsOuverts: 1 });
    const tous = ouvrirUnPaquet(ouvrirUnPaquet(ouvrirUnPaquet(un)));
    expect(tous.rentree).toEqual({ etape: 'bulletin', paquetsOuverts: 3 });
  });
});

describe('Cadeaux de Rentrée', () => {
  it('un catalogue réservé d\'environ 30 Cadeaux : ~12 Coloris, ~8 Trésors de famille, 10 Petits bonheurs exclusifs', () => {
    const categories = IDS_DES_CADEAUX.map((id) => CATALOGUE_DES_CADEAUX[id].categorie);
    expect(categories.filter((c) => c === 'coloris')).toHaveLength(12);
    expect(categories.filter((c) => c === 'tresor')).toHaveLength(8);
    expect(categories.filter((c) => c === 'petitBonheur')).toHaveLength(10);
  });

  it('la première Rentrée donne toujours le doudou tricoté par Mamie, un doudou comme les autres', () => {
    for (const graine of [1, 2, 3, 4, 5]) {
      const partie = aLaRentree(0, graine);
      const apres = deviner(partie, MAUVAISE_DEVINETTE(partie.personnalite));
      expect(bulletinDeRentree(apres)?.cadeaux).toEqual([{ id: 'doudouTricote' }]);
      expect(apres.objets).toContain('doudouTricote');
      expect(estDoudou('doudouTricote')).toBe(true);
    }
  });

  it('tirés sans doublon et en mélangeant les catégories', () => {
    const partie = aLaRentree(SEUILS_DES_MENTIONS.pretAConquerirLeMonde);
    const cadeaux = bulletinDeRentree(deviner(partie, partie.personnalite))!.cadeaux.map((c) => ('id' in c ? c.id : 'prime'));

    expect(new Set(cadeaux).size).toBe(5);
    const categories = new Set(cadeaux.map((id) => CATALOGUE_DES_CADEAUX[id as keyof typeof CATALOGUE_DES_CADEAUX].categorie));
    expect(categories.size).toBe(3);
  });

  it('jamais un Cadeau que la Famille a déjà reçu ; catalogue épuisé : chaque Cadeau dû devient une prime de Sous', () => {
    const presqueTout = IDS_DES_CADEAUX.filter((id) => id !== 'cabaneEnCouverture');
    const partie = aLaRentree(SEUILS_DES_MENTIONS.pleinDeCuriosite, 7, { famille: { bebes: [], cadeaux: presqueTout } });
    const apres = deviner(partie, MAUVAISE_DEVINETTE(partie.personnalite));

    expect(bulletinDeRentree(apres)?.cadeaux).toEqual([
      { id: 'cabaneEnCouverture' },
      { prime: PRIME_DU_CADEAU_DE_REMPLACEMENT },
      { prime: PRIME_DU_CADEAU_DE_REMPLACEMENT },
    ]);
    expect(apres.sous).toBe(partie.sous + PRIME_DE_RENTREE.pleinDeCuriosite + 2 * PRIME_DU_CADEAU_DE_REMPLACEMENT);
    expect(apres.famille.cadeaux).toHaveLength(IDS_DES_CADEAUX.length);
  });

  it('un Petit bonheur exclusif reçu peut arriver dès maintenant ; un Trésor rejoint les affaires', () => {
    const tout = IDS_DES_CADEAUX.filter((id) => id !== 'cabaneEnCouverture' && id !== 'boiteAMusique');
    const partie = aLaRentree(SEUILS_DES_MENTIONS.bienDansSesChaussons, 7, { famille: { bebes: [], cadeaux: tout } });
    const apres = deviner(partie, MAUVAISE_DEVINETTE(partie.personnalite));

    expect(apres.petitsBonheursDebloques).toContain('cabaneEnCouverture');
    expect(apres.objets).toContain('boiteAMusique');
  });
});

describe('Naissance suivante', () => {
  /** Une première enfance terminée : Bulletin reçu, quelques affaires et des Sous. */
  function apresLaRentree(): EtatPartie {
    const partie = aLaRentree(SEUILS_DES_MENTIONS.pleinDeCuriosite, 7, {
      objets: ['berceauCododo', 'hochet', 'doudouLapin', 'doudouOurs', 'tenue-ete-18-36'],
      ranges: ['hochet'],
      coloris: { 'tenue-ete-18-36': 'ciel' },
      sous: 640,
      petitsBonheursDebloques: ['photoDeFamille'],
    });
    return ouvrirUnPaquet(deviner(partie, partie.personnalite));
  }

  it("hérite de tout l'inventaire et des Sous (ADR 0002), et reçoit un doudou neuf", () => {
    const aine = apresLaRentree();
    const cadet = naitreDansLaFamille(aine, { prenom: 'Sacha', sexe: 'garcon' }, 99);

    expect(cadet.sous).toBe(aine.sous);
    expect(cadet.stock).toEqual(aine.stock);
    expect(cadet.ranges).toEqual(aine.ranges);
    expect(cadet.coloris).toEqual(aine.coloris);
    expect(cadet.objets.slice(0, aine.objets.length)).toEqual(aine.objets);
    const neufs = cadet.objets.slice(aine.objets.length);
    expect(neufs).toHaveLength(1);
    expect(DOUDOUS).toContain(neufs[0]);
    expect(aine.objets).not.toContain(neufs[0]);
    expect(cadet.objets).toContain(cadet.doudouPrefere);
    expect(cadet.doudouPrefereDecouvert).toBeNull();
  });

  it('si la Famille a déjà tous les doudous, le Bébé reçoit leur prix en Sous à la place (ADR 0002)', () => {
    const aine = apresLaRentree();
    const comble = { ...aine, objets: [...new Set([...aine.objets, ...DOUDOUS])] };
    const cadet = naitreDansLaFamille(comble, { prenom: 'Sacha', sexe: 'garcon' }, 99);

    expect(cadet.objets).toEqual(comble.objets);
    expect(cadet.sous).toBe(comble.sous + prix(cadet, 'doudouLapin'));
    expect(cadet.objets).toContain(cadet.doudouPrefere);
  });

  it("repart de zéro pour tout ce qui est propre au Bébé, et garde la Famille et ses déblocages", () => {
    const aine = apresLaRentree();
    const cadet = naitreDansLaFamille(aine, { prenom: 'Sacha', sexe: 'garcon' }, 99);

    expect(cadet.bebe).toEqual({ prenom: 'Sacha', sexe: 'garcon', ageSemaines: 0 });
    expect(cadet.epanouissement).toEqual({ alimentation: 0, hygiene: 0, curiosite: 0, langage: 0, motricite: 0 });
    expect(cadet.premieresFois).toEqual([]);
    expect(cadet.deblocages).toEqual([]);
    expect(cadet.rentree).toBeNull();
    expect(cadet.journee.jour).toBeNull();
    expect(cadet.famille).toEqual(aine.famille);
    expect(cadet.petitsBonheursDebloques).toEqual(aine.petitsBonheursDebloques);
  });

  it("n'a ni Trousseau ni guidage de Mamie : l'aîné l'accueille dans une Case", () => {
    const aine = apresLaRentree();
    const cadet = naitreDansLaFamille(aine, { prenom: 'Sacha', sexe: 'garcon' }, 99);

    expect(cadet.mamie.premiereJournee).toBe(false);
    expect(cadet.mamie.lieuxVisites).toEqual(aine.mamie.lieuxVisites);
    expect(cadet.journee.ouverture).toMatchObject({ recitatif: 'famille.accueil.recitatif' });
    expect(cadet.journee.ouverture?.bulle).toMatch(/^famille\.accueil\.bulle\.[1-3]$/);
    expect(cadet.journee.ouverture?.scene).toBeDefined();
  });

  it('commence sa première Journée le lendemain réel de la Rentrée, une seule Journée à la fois (spec §5)', () => {
    const aine = apresLaRentree();
    const cadet = naitreDansLaFamille(aine, { prenom: 'Sacha', sexe: 'garcon' }, 99);

    const leJourMeme = ouvrir(cadet, le(20));
    expect(leJourMeme.journee.jour).toBeNull();
    expect(soinPossible(leJourMeme, 'calin')).toBe(false);

    const lendemain = ouvrir(leJourMeme, le(21));
    expect(lendemain.journee.jour).toBe('2026-12-21');
    expect(lendemain.bebe.ageSemaines).toBe(0);
    expect(lendemain.jauges).toEqual(cadet.jauges);
    expect(soinPossible(lendemain, 'calin')).toBe(true);
  });

  it("n'a lieu qu'après le Bulletin", () => {
    const partie = aLaRentree(0);
    expect(() => naitreDansLaFamille(partie, { prenom: 'Sacha', sexe: 'garcon' }, 99)).toThrow();
  });

  it('les Coloris de cheveux reçus en Cadeau s\'ajoutent aux choix de la Naissance suivante', () => {
    const famille = { bebes: [], cadeaux: ['cuivre', 'boiteAMusique'] as const };
    expect(cheveuxDisponibles({ famille: { bebes: [], cadeaux: [] } })).toEqual([...CHEVEUX]);
    expect(cheveuxDisponibles({ famille: { ...famille, cadeaux: [...famille.cadeaux] } })).toEqual([...CHEVEUX, 'cuivre']);
  });
});

describe('Pas de puissance par les Cadeaux', () => {
  it("les Trésors de famille ne changent rien aux Soins", () => {
    const sans = bebeDe(60);
    const avec: EtatPartie = { ...sans, objets: [...sans.objets, 'boiteAMusique', 'timbaleEnArgent', 'couvertureEnPatchwork', 'chevalABascule', 'carillonEnBois', 'livreDeMamie', 'malleAuxSouvenirs'] };
    for (const soin of ['calin', 'jouer', 'histoire', 'balade'] as const) {
      const a = appliquerSoin(sans, soin).etat;
      const b = appliquerSoin(avec, soin).etat;
      expect(b.epanouissement).toEqual(a.epanouissement);
      expect(b.jauges).toEqual(a.jauges);
    }
  });
});
