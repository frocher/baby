import { describe, expect, it } from 'vitest';
import { appliquerSoin, naitre, soinConseille } from '../engine';
import { lireFichierExport, lireInstantane, migrer, preparerFichierExport } from './instantane';

const partieDeLou = () => appliquerSoin(naitre({ prenom: 'Lou', sexe: 'fille' }, 42), 'nourrir').etat;

describe('Instantané : lecture au chargement', () => {
  it('relit un instantané valide tel quel', () => {
    const partie = partieDeLou();

    const lu = lireInstantane(JSON.parse(JSON.stringify(partie)));

    expect(lu).toEqual({ ok: true, partie });
  });

  it("relit une partie d'avant la Naissance complète, sans guidage de Mamie", () => {
    const { naissance: _naissance, mamie: _mamie, ...ancienne } = partieDeLou();
    const { ouverture: _ouverture, ...journee } = ancienne.journee;

    const lu = lireInstantane({ ...ancienne, journee });

    expect(lu.ok && lu.partie.naissance.apparence).toEqual({ peau: 'claire', cheveux: 'chatain', yeux: 'marron' });
    expect(lu.ok && soinConseille(lu.partie)).toBeUndefined();
  });

  it('refuse un instantané qui ne ressemble pas à une partie', () => {
    expect(lireInstantane({ version: 1, bebe: { prenom: 'Lou' } })).toMatchObject({ ok: false, raison: 'invalide' });
    expect(lireInstantane('bonjour')).toMatchObject({ ok: false, raison: 'invalide' });
    expect(lireInstantane(undefined)).toMatchObject({ ok: false, raison: 'invalide' });
  });

  it('refuse un Soin inconnu dans le Journal', () => {
    const partie = partieDeLou();
    const abime = { ...partie, journee: { ...partie.journee, journal: [{ ...partie.journee.journal[0], soin: 'voler' }] } };

    expect(lireInstantane(abime)).toMatchObject({ ok: false, raison: 'invalide' });
  });

  it("refuse un instantané d'une version plus récente que le jeu, sans l'abîmer", () => {
    const venuDuFutur = { ...partieDeLou(), version: 99 };

    expect(lireInstantane(venuDuFutur)).toMatchObject({ ok: false, raison: 'tropRecente' });
  });
});

describe('Migrations séquentielles', () => {
  // Table fictive : le jeu n'a encore publié qu'une version, on vérifie la mécanique.
  const migrations = {
    1: (v1: Record<string, unknown>) => ({ ...v1, version: 2, sous: 0 }),
    2: (v2: Record<string, unknown>) => ({ ...v2, version: 3, album: [] }),
  };

  it("fait passer un instantané d'une version antérieure par chaque migration, dans l'ordre", () => {
    const resultat = migrer({ version: 1, bebe: 'Lou' }, migrations, 3);

    expect(resultat).toEqual({ ok: true, donnees: { version: 3, bebe: 'Lou', sous: 0, album: [] } });
  });

  it('ne touche pas un instantané déjà à jour', () => {
    expect(migrer({ version: 3, bebe: 'Lou' }, migrations, 3)).toEqual({ ok: true, donnees: { version: 3, bebe: 'Lou' } });
  });

  it('signale une version plus récente ou une migration manquante', () => {
    expect(migrer({ version: 4 }, migrations, 3)).toMatchObject({ ok: false, raison: 'tropRecente' });
    expect(migrer({ version: 0 }, migrations, 3)).toMatchObject({ ok: false, raison: 'invalide' });
    expect(migrer({ bebe: 'Lou' }, migrations, 3)).toMatchObject({ ok: false, raison: 'invalide' });
  });
});

describe('Fichier exporté', () => {
  it('fait l\'aller-retour export puis import sans rien perdre', () => {
    const partie = partieDeLou();

    const fichier = preparerFichierExport(partie, new Date('2026-12-20T18:30:00Z'));
    const relu = lireFichierExport(fichier.contenu);

    expect(relu).toEqual({ ok: true, partie });
  });

  it('nomme le fichier avec le prénom et la date', () => {
    const fichier = preparerFichierExport(partieDeLou(), new Date('2026-12-20T18:30:00Z'));

    expect(fichier.nom).toBe('bebe-en-cases-lou-2026-12-20.json');
    expect(fichier.type).toBe('application/json');
  });

  it('refuse un fichier qui n\'est pas du JSON', () => {
    expect(lireFichierExport('pas du tout du json')).toMatchObject({ ok: false, raison: 'illisible' });
  });

  it("refuse un JSON qui n'est pas une sauvegarde du jeu", () => {
    expect(lireFichierExport('{"nom":"liste de courses"}')).toMatchObject({ ok: false, raison: 'pasUneSauvegarde' });
  });

  it('refuse une sauvegarde du jeu abîmée', () => {
    const fichier = preparerFichierExport(partieDeLou(), new Date('2026-12-20T18:30:00Z'));
    const abime = JSON.parse(fichier.contenu);
    abime.partie.jauges = 'pleines';

    expect(lireFichierExport(JSON.stringify(abime))).toMatchObject({ ok: false, raison: 'invalide' });
  });

  it('refuse une sauvegarde venue d\'une version plus récente du jeu', () => {
    const fichier = preparerFichierExport(partieDeLou(), new Date('2026-12-20T18:30:00Z'));
    const futur = JSON.parse(fichier.contenu);
    futur.partie.version = 99;

    expect(lireFichierExport(JSON.stringify(futur))).toMatchObject({ ok: false, raison: 'tropRecente' });
  });
});
