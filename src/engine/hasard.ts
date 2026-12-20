/**
 * Générateur pseudo-aléatoire à graine (mulberry32). Son état est un entier 32 bits
 * stocké dans l'état de la partie : recharger une sauvegarde ne relance pas les tirages.
 */
export type Hasard = number;

export function semer(graine: number): Hasard {
  return graine >>> 0;
}

/** Tire un entier dans [0, n) et renvoie le nouvel état du hasard. */
export function tirerEntier(hasard: Hasard, n: number): [number, Hasard] {
  const suivant = (hasard + 0x6d2b79f5) >>> 0;
  let t = suivant;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const reel = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [Math.floor(reel * n), suivant];
}

/** Tire au millième près un événement de probabilité `chance` (0 à 1) : un seul tirage. */
export function tirerUneChance(hasard: Hasard, chance: number): [boolean, Hasard] {
  const [tirage, suivant] = tirerEntier(hasard, 1000);
  return [tirage < chance * 1000, suivant];
}
