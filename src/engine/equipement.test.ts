import { describe, expect, it } from 'vitest';
import {
  achatPossible,
  acheter,
  appliquerSoin,
  CALIBRAGE_DES_SOINS,
  dureeDuSoin,
  EQUIPEMENTS,
  naitre,
  prix,
  qualiteDeLEmplacement,
  SOINS_DISPONIBLES,
  type Deblocage,
  type EquipementId,
  type EtatPartie,
} from './index';

const nouveauNe = (): EtatPartie => {
  const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
  return { ...etat, sous: 10_000, stock: { ...etat.stock, toilette: 10 } };
};
const avecObjets = (...objets: EquipementId[]): EtatPartie => {
  const etat = nouveauNe();
  return { ...etat, objets: [...etat.objets, ...objets] };
};
const aAge = (etat: EtatPartie, ageSemaines: number): EtatPartie => ({ ...etat, bebe: { ...etat.bebe, ageSemaines } });
const avecDeblocages = (etat: EtatPartie, ...deblocages: Deblocage[]): EtatPartie => ({ ...etat, deblocages });

describe('Équipement', () => {
  it('le Trousseau offre berceau, matelas à langer et bassine, en qualité simple', () => {
    const etat = naitre({ prenom: 'Lou', sexe: 'fille' }, 42);

    expect(etat.objets).toEqual(expect.arrayContaining(['berceau', 'matelasALanger', 'bassine']));
    expect(qualiteDeLEmplacement(etat, 'couchage')).toBe('simple');
    expect(qualiteDeLEmplacement(etat, 'tableALanger')).toBe('simple');
    expect(qualiteDeLEmplacement(etat, 'baignoire')).toBe('simple');
    expect(qualiteDeLEmplacement(etat, 'repas')).toBeUndefined();
    expect(naitre({ prenom: 'Noé', sexe: 'garcon' }, 42, undefined, { trousseau: false }).objets).toEqual([]);
  });

  it('6 emplacements, chacun en 3 Qualités', () => {
    const qualites = new Map<string, Set<string>>();
    for (const { emplacement, qualite } of Object.values(EQUIPEMENTS)) {
      qualites.set(emplacement, (qualites.get(emplacement) ?? new Set()).add(qualite));
    }

    expect([...qualites.keys()].sort()).toEqual(['baignoire', 'couchage', 'pot', 'poussette', 'repas', 'tableALanger']);
    for (const parQualite of qualites.values()) expect(parQualite).toEqual(new Set(['simple', 'bon', 'super']));
  });

  it('coûte environ 1 Allocation en simple, 2 à 3 en bon, 6 en super, +25 % par Stade', () => {
    const etat = nouveauNe();

    expect(prix(etat, 'biberon')).toBe(100);
    expect(prix(etat, 'kitBiberons')).toBe(250);
    expect(prix(etat, 'chauffeBiberon')).toBe(600);
    expect(prix(aAge(etat, 26), 'chauffeBiberon')).toBe(750);
  });

  it('s\'achète une seule fois, sans usure', () => {
    const etat = acheter(nouveauNe(), 'poussette');

    expect(etat.sous).toBe(10_000 - 250);
    expect(qualiteDeLEmplacement(etat, 'poussette')).toBe('bon');
    expect(achatPossible(etat, 'poussette')).toBe(false);
  });

  it('le meilleur objet possédé est utilisé automatiquement', () => {
    expect(qualiteDeLEmplacement(avecObjets('berceauCododo'), 'couchage')).toBe('super');
    expect(qualiteDeLEmplacement(avecObjets('berceauABarreaux'), 'couchage')).toBe('bon');
  });

  it("un équipement hérité ne sert qu'une fois débloqué : chaise haute dès « Se tient assis », lit à 18 mois, pot dès « Premier mot »", () => {
    const herite = avecObjets('chaiseHauteAPlateau', 'litCabane', 'reducteurMarchepied');

    expect(qualiteDeLEmplacement(herite, 'repas')).toBeUndefined();
    expect(qualiteDeLEmplacement(herite, 'couchage')).toBe('simple');
    expect(qualiteDeLEmplacement(herite, 'pot')).toBeUndefined();
    const grand = avecDeblocages(aAge(herite, 80), 'chaiseHaute', 'pot');
    expect(qualiteDeLEmplacement(grand, 'repas')).toBe('super');
    expect(qualiteDeLEmplacement(grand, 'couchage')).toBe('super');
    expect(qualiteDeLEmplacement(grand, 'pot')).toBe('super');
  });

  it('à 18 mois, le Bébé ne tient plus dans son berceau : il lui faut un lit', () => {
    const avecBerceau = avecObjets('berceauCododo');

    expect(qualiteDeLEmplacement(aAge(avecBerceau, 77), 'couchage')).toBe('super');
    expect(qualiteDeLEmplacement(aAge(avecBerceau, 78), 'couchage')).toBeUndefined();
    expect(qualiteDeLEmplacement(aAge(avecObjets('berceauCododo', 'litSimple'), 78), 'couchage')).toBe('simple');
    // Les berceaux quittent alors la Boutique.
    expect(achatPossible(aAge(nouveauNe(), 78), 'berceauABarreaux')).toBe(false);
    expect(achatPossible(aAge(nouveauNe(), 78), 'litSimple')).toBe(true);
  });

  it('bon : les Jauges remontent davantage', () => {
    const sale = (etat: EtatPartie): EtatPartie => ({ ...etat, jauges: { ...etat.jauges, proprete: 10 } });
    const propreteApres = (etat: EtatPartie) => appliquerSoin(sale(etat), 'changer').etat.jauges.proprete;

    expect(propreteApres(avecObjets('tableDeChange'))).toBeGreaterThan(propreteApres(nouveauNe()));
    expect(dureeDuSoin(avecObjets('tableDeChange'), 'changer')).toBe(15);
  });

  it("super : le couchage, qui ne raccourcit pas la Sieste, améliore l'énergie qu'elle rend", () => {
    const fatigue = (etat: EtatPartie): EtatPartie => ({ ...etat, jauges: { ...etat.jauges, energie: 10 } });
    const energieApres = (...objets: EquipementId[]) => appliquerSoin(fatigue(avecObjets(...objets)), 'sieste').etat.jauges.energie;

    expect(energieApres('berceauCododo')).toBeGreaterThan(energieApres('berceauABarreaux'));
    expect(energieApres('berceauABarreaux')).toBeGreaterThan(energieApres());
  });

  it('sans équipement, le Soin reste possible, un peu moins efficace', () => {
    const affame = (etat: EtatPartie): EtatPartie => ({ ...etat, jauges: { ...etat.jauges, satiete: 10 } });
    const satieteApres = (etat: EtatPartie) => appliquerSoin(affame(etat), 'nourrir').etat.jauges.satiete;

    expect(satieteApres(avecObjets('biberon'))).toBeGreaterThan(satieteApres(nouveauNe()));
  });

  it.each([
    ['changer', 'tableALangerEquipee', 10],
    ['nourrir', 'chauffeBiberon', 20],
    ['bain', 'baignoireTransat', 20],
    ['balade', 'porteBebe', 45],
    ['coucher', 'berceauCododo', 20],
    ['sieste', 'berceauCododo', 60],
  ] as const)('super : %s raccourci par %s à %i minutes', (soin, objet, duree) => {
    expect(dureeDuSoin(avecObjets(objet), soin)).toBe(duree);
  });

  it('super après les Premières fois qui raccourcissent : Nourrir et Bain à 15 minutes, le Pot à 5', () => {
    const etat = avecDeblocages(avecObjets('chauffeBiberon', 'baignoireTransat', 'reducteurMarchepied'), 'nourrirSeul', 'seLaveLesMains', 'pot');

    expect(dureeDuSoin(etat, 'nourrir')).toBe(15);
    expect(dureeDuSoin(etat, 'bain')).toBe(15);
    expect(dureeDuSoin(etat, 'pot')).toBe(5);
  });

  it('un Soin ne descend jamais sous la moitié de sa durée de base', () => {
    const toutSuper = avecDeblocages(
      avecObjets(...(Object.keys(EQUIPEMENTS) as EquipementId[])),
      'pot',
      'nourrirSeul',
      'seLaveLesMains',
      'histoireLongue',
      'chaiseHaute',
    );
    for (const soin of SOINS_DISPONIBLES) {
      expect(dureeDuSoin(toutSuper, soin), soin).toBeGreaterThanOrEqual(CALIBRAGE_DES_SOINS[soin].duree / 2);
    }
  });

  it('le pot arrive avec « Premier mot », la chaise haute avec « Se tient assis », le lit à 18 mois', () => {
    const etat = nouveauNe();

    expect(achatPossible(etat, 'petitPot')).toBe(false);
    expect(achatPossible(avecDeblocages(etat, 'pot'), 'petitPot')).toBe(true);
    expect(achatPossible(aAge(etat, 30), 'chaiseHaute')).toBe(false);
    expect(achatPossible(avecDeblocages(aAge(etat, 30), 'chaiseHaute'), 'chaiseHaute')).toBe(true);
    expect(achatPossible(aAge(etat, 76), 'litSimple')).toBe(false);
    expect(achatPossible(aAge(etat, 78), 'litSimple')).toBe(true);
  });
});
