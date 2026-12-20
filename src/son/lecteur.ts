import { BRUITAGES } from './bruitages';
import type { SonId } from './declencheurs';

/** Volume général par défaut : le son est activé, mais bas. */
export const VOLUME_PAR_DEFAUT = 0.25;

/** Ce qui produit réellement le son (Web Audio dans le navigateur). */
export interface SortieAudio {
  /** Volume général, appliqué aussi à ce qui joue déjà. */
  regler(volume: number): void;
  jouerFichier(fichier: string): void;
  jouerBerceuse(): void;
  arreterMusique(): void;
}

export interface LecteurSon {
  estCoupe(): boolean;
  /** Coupe ou rétablit le son ; la préférence elle-même vit dans les Réglages (`sonCoupe`). */
  couper(coupe: boolean): void;
  jouer(son: SonId): void;
  abonner(ecouteur: () => void): () => void;
}

/** Le lecteur de l'application : activé à volume bas jusqu'à ce que les Réglages disent le contraire. */
export function creerLecteurSon({ sortie }: { sortie: SortieAudio }): LecteurSon {
  const ecouteurs = new Set<() => void>();
  let coupe = false;
  sortie.regler(VOLUME_PAR_DEFAUT);

  return {
    estCoupe: () => coupe,

    couper(oui) {
      if (oui === coupe) return;
      coupe = oui;
      if (coupe) sortie.arreterMusique();
      sortie.regler(coupe ? 0 : VOLUME_PAR_DEFAUT);
      for (const ecouteur of ecouteurs) ecouteur();
    },

    jouer(son) {
      if (coupe) return;
      if (son === 'berceuse') sortie.jouerBerceuse();
      else sortie.jouerFichier(BRUITAGES[son].fichier);
    },

    abonner(ecouteur) {
      ecouteurs.add(ecouteur);
      return () => void ecouteurs.delete(ecouteur);
    },
  };
}
