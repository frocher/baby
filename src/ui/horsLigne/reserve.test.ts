import { describe, expect, it } from 'vitest';
import { remplirLaReserve } from './reserve';

function reserveDeTest(presentes: string[], introuvables: string[] = []) {
  const contenu = new Set(presentes);
  const demandes: string[] = [];
  return {
    contenu,
    demandes,
    match: async (url: string) => (contenu.has(url) ? {} : undefined),
    add: async (url: string) => {
      demandes.push(url);
      if (introuvables.includes(url)) throw new Error('réseau');
      contenu.add(url);
    },
  };
}

describe('Réserve d\'images', () => {
  it('ne télécharge que les images qui manquent, dans l\'ordre', async () => {
    const reserve = reserveDeTest(['b']);

    await remplirLaReserve(reserve, ['a', 'b', 'c', 'd'], new AbortController().signal);

    expect(reserve.demandes).toEqual(['a', 'c', 'd']);
    expect([...reserve.contenu].sort()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('continue quand une image échoue', async () => {
    const reserve = reserveDeTest([], ['b']);

    await remplirLaReserve(reserve, ['a', 'b', 'c', 'd', 'e', 'f'], new AbortController().signal);

    expect([...reserve.contenu].sort()).toEqual(['a', 'c', 'd', 'e', 'f']);
  });

  it('s\'arrête dès qu\'on l\'interrompt', async () => {
    const reserve = reserveDeTest([]);
    const arret = new AbortController();
    arret.abort();

    await remplirLaReserve(reserve, ['a', 'b'], arret.signal);

    expect(reserve.demandes).toEqual([]);
  });
});
