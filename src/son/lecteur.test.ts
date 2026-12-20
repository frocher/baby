import { describe, expect, it } from 'vitest';
import { creerLecteurSon, VOLUME_PAR_DEFAUT, type SortieAudio } from './lecteur';

/** Sortie qui note ce qu'on lui demande, comme le ferait un haut-parleur bavard. */
function sortieEspion() {
  const appels: string[] = [];
  const sortie: SortieAudio = {
    regler: (volume) => appels.push(`volume ${volume}`),
    jouerFichier: (fichier) => appels.push(`fichier ${fichier}`),
    jouerBerceuse: () => appels.push('berceuse'),
    arreterMusique: () => appels.push('silence'),
  };
  return { sortie, appels };
}

/** Même contrat que localStorage : `null` pour une clé absente, valeurs en texte. */
function stockageMemoire(): Pick<Storage, 'getItem' | 'setItem'> {
  const valeurs = new Map<string, string>();
  return {
    getItem: (cle) => valeurs.get(cle) ?? null,
    setItem: (cle, valeur) => void valeurs.set(cle, String(valeur)),
  };
}

describe('lecteur de son', () => {
  it('est activé par défaut, à volume bas', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie, preferences: stockageMemoire() });

    expect(lecteur.estCoupe()).toBe(false);
    expect(VOLUME_PAR_DEFAUT).toBeGreaterThan(0);
    expect(VOLUME_PAR_DEFAUT).toBeLessThanOrEqual(0.3);
    expect(appels).toEqual([`volume ${VOLUME_PAR_DEFAUT}`]);
  });

  it('joue les Bruitages depuis leur fichier et la berceuse en boîte à musique', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie, preferences: stockageMemoire() });
    appels.length = 0;

    lecteur.jouer('case-pose');
    lecteur.jouer('berceuse');

    expect(appels).toEqual(['fichier sons/case-pose.mp3', 'berceuse']);
  });

  it('couper le son fait taire tout de suite la berceuse en cours, puis plus rien ne sonne', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie, preferences: stockageMemoire() });
    lecteur.jouer('berceuse');
    appels.length = 0;

    lecteur.basculer();
    lecteur.jouer('case-pose');
    lecteur.jouer('berceuse');

    expect(lecteur.estCoupe()).toBe(true);
    expect(appels).toEqual(['silence', 'volume 0']);
  });

  it('rétablir le son revient au volume bas', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie, preferences: stockageMemoire() });
    lecteur.basculer();
    appels.length = 0;

    lecteur.basculer();

    expect(lecteur.estCoupe()).toBe(false);
    expect(appels).toContain(`volume ${VOLUME_PAR_DEFAUT}`);
  });

  it('se souvient du son coupé d’une visite à l’autre', () => {
    const preferences = stockageMemoire();
    creerLecteurSon({ sortie: sortieEspion().sortie, preferences }).basculer();

    const { sortie, appels } = sortieEspion();
    const relu = creerLecteurSon({ sortie, preferences });

    expect(relu.estCoupe()).toBe(true);
    expect(appels).toEqual(['volume 0']);
  });

  it('prévient ses abonnés quand on coupe ou rétablit le son', () => {
    const lecteur = creerLecteurSon({ sortie: sortieEspion().sortie, preferences: stockageMemoire() });
    const vus: boolean[] = [];
    const desabonner = lecteur.abonner(() => vus.push(lecteur.estCoupe()));

    lecteur.basculer();
    lecteur.basculer();
    desabonner();
    lecteur.basculer();

    expect(vus).toEqual([true, false]);
  });

  it('se coupe quand même si le stockage est indisponible', () => {
    const preferences: Pick<Storage, 'getItem' | 'setItem'> = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const lecteur = creerLecteurSon({ sortie: sortieEspion().sortie, preferences });

    expect(lecteur.estCoupe()).toBe(false);
    expect(() => lecteur.basculer()).not.toThrow();
    expect(lecteur.estCoupe()).toBe(true);
  });
});
