/**
 * Le hasard propre au Parent simulé (mulberry32), distinct de celui du moteur :
 * les décisions d'un profil ne décalent pas les tirages de la partie.
 */
export class Tirage {
  private etat: number;

  constructor(graine: number) {
    this.etat = graine >>> 0;
  }

  /** Un réel dans [0, 1). */
  reel(): number {
    this.etat = (this.etat + 0x6d2b79f5) >>> 0;
    let t = this.etat;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Un entier dans [min, max]. */
  entre(min: number, max: number): number {
    return min + Math.floor(this.reel() * (max - min + 1));
  }

  /** Vrai avec la probabilité `p`. */
  chance(p: number): boolean {
    return this.reel() < p;
  }

  parmi<T>(valeurs: readonly T[]): T {
    const valeur = valeurs[Math.floor(this.reel() * valeurs.length)];
    if (valeur === undefined) throw new Error('Tirage parmi une liste vide');
    return valeur;
  }
}
