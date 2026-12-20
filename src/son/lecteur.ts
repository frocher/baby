import { BRUITAGES } from './bruitages';
import type { SonId } from './declencheurs';

/** Volume général par défaut : le son est activé, mais bas. */
export const VOLUME_PAR_DEFAUT = 0.25;

const CLE_PREFERENCE = 'bebe-en-cases.son-coupe';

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
  /** Coupe ou rétablit le son, et s'en souvient. */
  basculer(): void;
  jouer(son: SonId): void;
  abonner(ecouteur: () => void): () => void;
}

/**
 * Le son est une préférence de l'appareil, pas de la partie : elle vaut avant toute
 * Naissance et n'est ni exportée ni importée avec l'instantané.
 */
export function creerLecteurSon({
  sortie,
  preferences,
}: {
  sortie: SortieAudio;
  preferences: Pick<Storage, 'getItem' | 'setItem'>;
}): LecteurSon {
  const ecouteurs = new Set<() => void>();
  let coupe = lirePreference();
  sortie.regler(coupe ? 0 : VOLUME_PAR_DEFAUT);

  function lirePreference() {
    try {
      return preferences.getItem(CLE_PREFERENCE) === 'oui';
    } catch {
      return false;
    }
  }

  function ecrirePreference() {
    try {
      preferences.setItem(CLE_PREFERENCE, coupe ? 'oui' : 'non');
    } catch {
      // Navigation privée ou stockage plein : la préférence ne vaudra que pour cette visite.
    }
  }

  return {
    estCoupe: () => coupe,

    basculer() {
      coupe = !coupe;
      if (coupe) sortie.arreterMusique();
      sortie.regler(coupe ? 0 : VOLUME_PAR_DEFAUT);
      ecrirePreference();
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
