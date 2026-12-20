/**
 * Berceuse en boîte à musique, jouée au Coucher et à la Rentrée.
 * Air : Wiegenlied op. 49 n° 4 de Johannes Brahms (1868, domaine public), transposé en do
 * et simplifié ; aucun enregistrement : la sortie audio le synthétise note par note.
 */

const TEMPO = 76; // noires par minute

/** [note, durée en noires] */
const PARTITION: readonly (readonly [string, number])[] = [
  // Bonsoir, bonne nuit…
  ['E4', 0.5], ['E4', 0.5], ['G4', 2], ['E4', 0.5], ['E4', 0.5], ['G4', 2],
  ['E4', 0.5], ['G4', 0.5], ['C5', 1], ['B4', 1.5], ['A4', 0.5], ['A4', 1], ['G4', 2],
  ['D4', 0.5], ['E4', 0.5], ['F4', 2], ['D4', 0.5], ['D4', 0.5], ['E4', 0.5], ['F4', 2],
  ['D4', 0.5], ['F4', 0.5], ['B4', 0.5], ['A4', 0.5], ['G4', 1], ['B4', 1], ['C5', 3],
  // … dors, mon petit
  ['C4', 0.5], ['C4', 0.5], ['C5', 2], ['A4', 0.5], ['F4', 0.5], ['G4', 3],
  ['E4', 0.5], ['C4', 0.5], ['F4', 1], ['G4', 1], ['A4', 1], ['G4', 3],
  ['C4', 0.5], ['C4', 0.5], ['C5', 2], ['A4', 0.5], ['F4', 0.5], ['G4', 3],
  ['E4', 0.5], ['C4', 0.5], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 4],
];

const DEMI_TONS: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

export interface NoteJouee {
  frequence: number;
  /** En secondes depuis le début de l'air. */
  debut: number;
  duree: number;
}

function frequence(note: string): number {
  const demiTons = DEMI_TONS[note[0] ?? 'A'] ?? 0;
  const octave = Number(note.slice(1));
  return 440 * 2 ** ((demiTons + 12 * (octave - 4)) / 12);
}

export function notesDeLaBerceuse(): NoteJouee[] {
  const noire = 60 / TEMPO;
  let instant = 0;
  return PARTITION.map(([note, temps]) => {
    const jouee = { frequence: frequence(note), debut: instant, duree: temps * noire };
    instant += temps * noire;
    return jouee;
  });
}
