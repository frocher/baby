import { describe, expect, it } from 'vitest';
import { notesDeLaBerceuse } from './berceuse';

describe('la berceuse', () => {
  const notes = notesDeLaBerceuse();

  it('joue un air complet, une seule fois, en moins d’une minute', () => {
    const fin = Math.max(...notes.map((n) => n.debut + n.duree));
    expect(notes.length).toBeGreaterThan(40);
    expect(fin).toBeGreaterThan(20);
    expect(fin).toBeLessThan(60);
  });

  it('commence tout de suite et avance note après note', () => {
    expect(notes[0]?.debut).toBe(0);
    for (let i = 1; i < notes.length; i++) {
      expect(notes[i]!.debut).toBeGreaterThan(notes[i - 1]!.debut);
    }
  });

  it('reste dans le registre doux d’une boîte à musique (do 4 à do 5, accordé sur le la 440)', () => {
    const frequences = notes.map((n) => n.frequence);
    expect(Math.min(...frequences)).toBeCloseTo(261.63, 1); // do 4
    expect(Math.max(...frequences)).toBeCloseTo(523.25, 1); // do 5
  });
});
