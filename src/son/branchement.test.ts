import { describe, expect, it } from 'vitest';
import { createStore } from 'zustand/vanilla';
import { appliquerSoin, naitre, type EtatPartie } from '../engine';
import { brancherSon } from './branchement';
import type { SonId } from './declencheurs';

interface Jeu {
  statut: 'chargement' | 'pret';
  partie: EtatPartie | undefined;
  preferences: { reglages: { sonCoupe: boolean } };
}

const sonActif = { reglages: { sonCoupe: false } };

function monter(initial: Partial<Jeu> = {}) {
  const jeu = createStore<Jeu>(() => ({ statut: 'chargement', partie: undefined, preferences: sonActif, ...initial }));
  const joues: SonId[] = [];
  const coupures: boolean[] = [];
  const debrancher = brancherSon(jeu, { jouer: (son) => joues.push(son), couper: (coupe) => coupures.push(coupe) });
  return { jeu, joues, coupures, debrancher };
}

const lou = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 7);

describe('le son suit la partie', () => {
  it('relire une sauvegarde au démarrage ne fait aucun bruit, même une Journée finie', () => {
    const { jeu, joues } = monter();
    const couchee = appliquerSoin(lou(), 'coucher').etat;

    jeu.setState({ statut: 'pret', partie: couchee });

    expect(joues).toEqual([]);
  });

  it('les Soins suivants font poser leur Case, et le Coucher lance la berceuse', () => {
    const { jeu, joues } = monter();
    jeu.setState({ statut: 'pret', partie: lou() });

    const apresCalin = appliquerSoin(jeu.getState().partie!, 'calin').etat;
    jeu.setState({ partie: apresCalin });
    jeu.setState({ partie: appliquerSoin(apresCalin, 'coucher').etat });

    expect(joues).toEqual(['case-pose', 'onomatopee-ding', 'case-pose', 'berceuse']);
  });

  it('la Naissance, après le chargement, tourne la première page', () => {
    const { jeu, joues } = monter();
    jeu.setState({ statut: 'pret', partie: undefined });

    jeu.setState({ partie: lou() });

    expect(joues).toEqual(['page-tourne']);
  });

  it('suit le réglage « son coupé » des préférences, dès leur lecture au démarrage', () => {
    const { jeu, coupures } = monter();

    jeu.setState({ preferences: { reglages: { sonCoupe: true } } });
    jeu.setState({ statut: 'pret' });
    jeu.setState({ preferences: { reglages: { sonCoupe: false } } });

    expect(coupures).toEqual([false, true, false]);
  });

  it('se débranche', () => {
    const { jeu, joues, debrancher } = monter({ statut: 'pret', partie: lou() });
    debrancher();

    jeu.setState({ partie: appliquerSoin(lou(), 'calin').etat });

    expect(joues).toEqual([]);
  });
});
