import { describe, expect, it } from 'vitest';
import { couleurDuFilet, expressionDuFilet } from './filet';

describe('Filet de sécurité : le Bébé en calques quand la scène manque', () => {
  it.each([
    [{ soin: 'nourrir', expression: 'content', scene: 'nourrir.0-6' }, 'content'],
    [{ soin: 'nourrir', expression: 'pleurs', scene: 'nourrir.0-6' }, 'pleure'],
    [{ soin: 'jouer', expression: 'colere', scene: 'jouer.0-6' }, 'boude'],
    [{ soin: 'changer', expression: 'content', scene: 'changer.6-12.grognon' }, 'boude'],
    [{ soin: 'sieste', expression: 'content', scene: 'sieste.0-6' }, 'dort'],
    [{ soin: 'coucher', expression: 'content', scene: 'coucher.0-6' }, 'dort'],
  ] as const)('montre la bonne expression (%o)', (vignette, attendue) => {
    expect(expressionDuFilet(vignette)).toBe(attendue);
  });

  it('peint le fond de la couleur du Stade de la scène', () => {
    const couleurs = ['nourrir.0-6', 'nourrir.6-12', 'balade.ete.12-18', 'coucher.18-36.grognon'].map((cle) =>
      couleurDuFilet(cle, '0-6'),
    );

    expect(new Set(couleurs).size).toBe(4);
    expect(couleurs[0]).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('prend le Stade du Bébé quand la clé n\'en porte pas', () => {
    expect(couleurDuFilet('trousseau', '6-12')).toBe(couleurDuFilet('nourrir.6-12', '0-6'));
    expect(couleurDuFilet(undefined, '12-18')).toBe(couleurDuFilet('bain.12-18', '0-6'));
  });
});
