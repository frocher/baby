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

describe('lecteur de son', () => {
  it('est activé par défaut, à volume bas', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie });

    expect(lecteur.estCoupe()).toBe(false);
    expect(VOLUME_PAR_DEFAUT).toBeGreaterThan(0);
    expect(VOLUME_PAR_DEFAUT).toBeLessThanOrEqual(0.3);
    expect(appels).toEqual([`volume ${VOLUME_PAR_DEFAUT}`]);
  });

  it('joue les Bruitages depuis leur fichier et la berceuse en boîte à musique', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie });
    appels.length = 0;

    lecteur.jouer('case-pose');
    lecteur.jouer('berceuse');

    expect(appels).toEqual(['fichier sons/case-pose.mp3', 'berceuse']);
  });

  it('couper le son fait taire tout de suite la berceuse en cours, puis plus rien ne sonne', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie });
    lecteur.jouer('berceuse');
    appels.length = 0;

    lecteur.couper(true);
    lecteur.jouer('case-pose');
    lecteur.jouer('berceuse');

    expect(lecteur.estCoupe()).toBe(true);
    expect(appels).toEqual(['silence', 'volume 0']);
  });

  it('rétablir le son revient au volume bas', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie });
    lecteur.couper(true);
    appels.length = 0;

    lecteur.couper(false);

    expect(lecteur.estCoupe()).toBe(false);
    expect(appels).toContain(`volume ${VOLUME_PAR_DEFAUT}`);
  });

  it('prévient ses abonnés quand on coupe ou rétablit le son', () => {
    const lecteur = creerLecteurSon({ sortie: sortieEspion().sortie });
    const vus: boolean[] = [];
    const desabonner = lecteur.abonner(() => vus.push(lecteur.estCoupe()));

    lecteur.couper(true);
    lecteur.couper(false);
    desabonner();
    lecteur.couper(true);

    expect(vus).toEqual([true, false]);
  });

  it('couper un son déjà coupé ne change rien', () => {
    const { sortie, appels } = sortieEspion();
    const lecteur = creerLecteurSon({ sortie });
    lecteur.couper(true);
    appels.length = 0;

    lecteur.couper(true);

    expect(appels).toEqual([]);
  });

});
