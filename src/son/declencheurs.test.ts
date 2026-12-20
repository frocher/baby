import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, type EtatPartie, type SoinId } from '../engine';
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

  it('la Naissance tourne la première page', () => {
    expect(sonsAJouer(undefined, nouveauNe())).toEqual(['page-tourne']);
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
