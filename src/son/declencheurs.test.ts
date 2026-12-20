import { describe, expect, it } from 'vitest';
import { acheter, appliquerSoin, deviner, estUnPetitBonheur, naitre, ouvrir, ouvrirUnPaquet, type EtatPartie, type MomentLocal, type SoinId } from '../engine';
import { sonsAJouer } from './declencheurs';

const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
const soigner = (etat: EtatPartie, ...soins: SoinId[]) =>
  soins.reduce((e, soin) => appliquerSoin(e, soin).etat, etat);

describe('sons joués quand la partie change', () => {
  it('une Case qui se pose fait son bruitage, sans musique', () => {
    const avant = nouveauNe();
    expect(sonsAJouer(avant, soigner(avant, 'changer'))).toEqual(['case-pose']);
  });

  it.each([
    ['calin', 'onomatopee-ding'],
    ['nourrir', 'onomatopee-plop'],
    ['bain', 'onomatopee-ploc'],
    ['jouer', 'onomatopee-boing'],
  ] as const)("l'onomatopée écrite dans la Case du %s se fait entendre", (soin, son) => {
    const avant = { ...nouveauNe(), stock: { ...nouveauNe().stock, toilette: 5 } };
    expect(sonsAJouer(avant, soigner(avant, soin))).toEqual(['case-pose', son]);
  });

  it('le Coucher pose sa Case puis lance la berceuse', () => {
    const avant = soigner(nouveauNe(), 'nourrir');
    expect(sonsAJouer(avant, soigner(avant, 'coucher'))).toEqual(['case-pose', 'berceuse']);
  });

  it('un achat à la Boutique fait tinter les Sous', () => {
    const avant = { ...nouveauNe(), sous: 100 };
    expect(sonsAJouer(avant, acheter(avant, 'couches'))).toEqual(['achat']);
  });

  it('une Première fois sonne son carillon après la Case du Soin', () => {
    const ne = nouveauNe();
    const avant: EtatPartie = {
      ...ne,
      bebe: { ...ne.bebe, ageSemaines: 6 },
      epanouissement: { alimentation: 300, hygiene: 300, curiosite: 300, langage: 300, motricite: 300 },
    };
    expect(sonsAJouer(avant, soigner(avant, 'calin'))).toEqual(['case-pose', 'onomatopee-ding', 'premiere-fois']);
  });

  it('la Naissance tourne la première page', () => {
    expect(sonsAJouer(undefined, nouveauNe())).toEqual(['page-tourne']);
  });

  it('la Journée suivante tourne la page, sans relancer la berceuse', () => {
    const lundi: MomentLocal = { annee: 2026, mois: 12, jour: 21, heure: 9, minute: 0 };
    const mardi: MomentLocal = { ...lundi, jour: 22 };
    const couche = soigner(ouvrir(nouveauNe(), lundi), 'calin', 'coucher');

    expect(sonsAJouer(couche, ouvrir(couche, mardi))).toEqual(['page-tourne']);
  });

  it('rien ne sonne si la partie ne change pas', () => {
    const etat = soigner(nouveauNe(), 'calin', 'coucher');
    expect(sonsAJouer(etat, etat)).toEqual([]);
    expect(sonsAJouer(undefined, undefined)).toEqual([]);
  });

  it('aucune musique pendant la Journée', () => {
    let etat = nouveauNe();
    for (const soin of ['calin', 'nourrir', 'changer', 'calin', 'nourrir'] as const) {
      const suivant = soigner(etat, soin);
      expect(sonsAJouer(etat, suivant)).not.toContain('berceuse');
      etat = suivant;
    }
  });

  it('un Imprévu sonne après la Case du Soin qui l\'a déclenché', () => {
    const ne = nouveauNe();
    const deuxiemeJour: EtatPartie = { ...ne, mamie: { ...ne.mamie, premiereJournee: false } };
    // Un état du hasard où Nourrir est suivi d'un Imprévu.
    const avant = Array.from({ length: 200 }, (_, hasard) => ({ ...deuxiemeJour, hasard })).find(
      (etat) => soigner(etat, 'nourrir').journee.imprevu !== undefined,
    )!;

    expect(sonsAJouer(avant, soigner(avant, 'nourrir'))).toEqual(['case-pose', 'onomatopee-plop', 'imprevu']);
  });

  it('un Petit bonheur sonne après la Case du Soin qui le précède (#32)', () => {
    const ne = nouveauNe();
    const deuxiemeJour: EtatPartie = { ...ne, mamie: { ...ne.mamie, premiereJournee: false } };
    // Un état du hasard où la Balade est suivie d'un Petit bonheur, sans Imprévu.
    const avant = Array.from({ length: 500 }, (_, hasard) => ({ ...deuxiemeJour, hasard })).find((etat) => {
      const apres = soigner(etat, 'balade');
      return apres.journee.journal.some(estUnPetitBonheur) && apres.journee.imprevu === undefined;
    })!;

    expect(sonsAJouer(avant, soigner(avant, 'balade'))).toEqual(['case-pose', 'petit-bonheur']);
  });

  describe('à la Rentrée', () => {
    const derniereJournee = (): EtatPartie => {
      const ne = nouveauNe();
      return { ...ne, bebe: { ...ne.bebe, ageSemaines: 154 }, mamie: { ...ne.mamie, premiereJournee: false } };
    };

    it('la scène de Rentrée se pose avec la berceuse', () => {
      const avant = derniereJournee();
      expect(sonsAJouer(avant, soigner(avant, 'coucher'))).toEqual(['case-pose', 'berceuse']);
    });

    it('le Bulletin fait tinter la prime, chaque paquet ouvert fait son bruit de papier', () => {
      const rentree = soigner(derniereJournee(), 'coucher');
      const bulletin = deviner(rentree, rentree.personnalite);
      expect(sonsAJouer(rentree, bulletin)).toEqual(['sous']);
      expect(sonsAJouer(bulletin, ouvrirUnPaquet(bulletin))).toEqual(['paquet-cadeau']);
    });
  });
});
