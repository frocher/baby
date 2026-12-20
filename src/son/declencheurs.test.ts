import { describe, expect, it } from 'vitest';
import { acheter, appliquerSoin, naitre, ouvrir, type EtatPartie, type MomentLocal, type SoinId } from '../engine';
import { sonsAJouer } from './declencheurs';

const nouveauNe = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
const soigner = (etat: EtatPartie, ...soins: SoinId[]) =>
  soins.reduce((e, soin) => appliquerSoin(e, soin).etat, etat);

describe('sons joués quand la partie change', () => {
  it('une Case qui se pose fait son bruitage, sans musique', () => {
    const avant = nouveauNe();
    expect(sonsAJouer(avant, soigner(avant, 'calin'))).toEqual(['case-pose']);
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
      epanouissement: { alimentation: 100, hygiene: 100, curiosite: 100, langage: 100, motricite: 100 },
    };
    expect(sonsAJouer(avant, soigner(avant, 'calin'))).toEqual(['case-pose', 'premiere-fois']);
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
});
