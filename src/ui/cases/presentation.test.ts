import { describe, expect, it } from 'vitest';
import { presentationDeLaCase } from './presentation';

const vignette = { soin: 'calin', expression: 'content', scene: 'calin.0-6' } as const;

describe('Mise en page des Cases de la Planche', () => {
  it('élargit une Case sur quatre', () => {
    const larges = [0, 1, 2, 3, 4, 5, 6, 7].map((rang) => presentationDeLaCase(vignette, rang, 8).large);

    expect(larges).toEqual([false, false, false, true, false, false, false, true]);
  });

  it('met la dernière Case en évidence', () => {
    expect(presentationDeLaCase(vignette, 2, 3).derniere).toBe(true);
    expect(presentationDeLaCase(vignette, 1, 3).derniere).toBe(false);
  });

  it('hérisse la bulle quand le Bébé crie', () => {
    expect(presentationDeLaCase({ ...vignette, expression: 'pleurs' }, 0, 1).bulle).toBe('cri');
    expect(presentationDeLaCase({ ...vignette, expression: 'colere' }, 0, 1).bulle).toBe('cri');
    expect(presentationDeLaCase(vignette, 0, 1).bulle).toBe('parole');
  });

  it('ajoute parfois une onomatopée', () => {
    expect(presentationDeLaCase({ ...vignette, soin: 'nourrir' }, 0, 1).onomatopee).toBe('onomatopee.nourrir');
    expect(presentationDeLaCase({ ...vignette, soin: 'changer' }, 0, 1).onomatopee).toBeUndefined();
  });
});
