import { describe, expect, it } from 'vitest';
import { lirePreferences } from '../../etat/preferences';
import { attributsDAffichage } from './affichage';

const reglagesParDefaut = () => lirePreferences(undefined).reglages;

describe("Réglages d'affichage", () => {
  it('par défaut : texte normal, lettrage BD, animations selon l’appareil', () => {
    expect(lirePreferences({ reglages: { guidageMamie: false } }).reglages).toEqual({
      guidageMamie: false,
      tailleTexte: 'normal',
      policeLisible: false,
      animations: 'appareil',
      sonCoupe: false,
    });
  });

  it("ignore une valeur inconnue plutôt que de perdre les autres réglages", () => {
    const lues = lirePreferences({ reglages: { tailleTexte: 'gigantesque', policeLisible: true } }).reglages;
    expect(lues.policeLisible).toBe(true);
    expect(lues.tailleTexte).toBe('normal');
  });

  it("suit par défaut la préférence « réduire les animations » de l'appareil", () => {
    expect(attributsDAffichage(reglagesParDefaut(), true)).toMatchObject({ mouvement: 'reduit' });
    expect(attributsDAffichage(reglagesParDefaut(), false)).toMatchObject({ mouvement: 'normal' });
  });

  it("le réglage manuel l'emporte sur l'appareil", () => {
    const r = reglagesParDefaut();
    expect(attributsDAffichage({ ...r, animations: 'reduites' }, false)).toMatchObject({ mouvement: 'reduit' });
    expect(attributsDAffichage({ ...r, animations: 'normales' }, true)).toMatchObject({ mouvement: 'normal' });
  });

  it('donne la taille du texte et la police', () => {
    const r = reglagesParDefaut();
    expect(attributsDAffichage(r, false)).toEqual({ taille: 'normal', police: 'bd', mouvement: 'normal' });
    expect(attributsDAffichage({ ...r, tailleTexte: 'tresGrand', policeLisible: true }, false)).toEqual({
      taille: 'tresGrand',
      police: 'lisible',
      mouvement: 'normal',
    });
  });
});
