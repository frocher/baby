import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STADES } from '../../engine';
import { MANIFESTE } from '../cases/manifeste';
import { imagesAGarder, imagesDuStade } from './images';

const PUBLIC = join(import.meta.dirname, '../../../public');

describe('Images à garder hors ligne', () => {
  it('donne, pour un Stade, ses scènes avec leurs masques et ses calques', () => {
    const images = imagesDuStade('6-12');

    expect(images).toContain('scenes/calin.6-12/scene.webp');
    expect(images).toContain('scenes/calin.6-12/yeux.webp');
    expect(images).toContain('scenes/balade.hiver.6-12/peau.webp');
    expect(images).toContain('calques/6-12/boude/visage.webp');
    expect(images).not.toContain('scenes/calin.0-6/scene.webp');
  });

  it('range les scènes sans Stade dans celui où elles arrivent au plus tôt', () => {
    expect(imagesDuStade('0-6')).toContain('scenes/naissance/scene.webp');
    expect(imagesDuStade('0-6')).toContain('scenes/premiereFois.premierSourire/scene.webp');
    expect(imagesDuStade('6-12')).toContain('scenes/premiereFois.premierMot/scene.webp');
    expect(imagesDuStade('0-6')).not.toContain('scenes/premiereFois.premierMot/scene.webp');
  });

  it('couvre toutes les scènes du manifeste, chacune dans un seul Stade', () => {
    const scenes = STADES.flatMap(imagesDuStade).filter((chemin) => chemin.endsWith('/scene.webp'));

    expect(scenes.sort()).toEqual(Object.values(MANIFESTE).map((fichiers) => fichiers.scene).sort());
  });

  it('ne nomme que des fichiers présents', () => {
    expect(STADES.flatMap(imagesDuStade).filter((chemin) => !existsSync(join(PUBLIC, chemin)))).toEqual([]);
  });

  it('s\'en tient au premier Stade avant la Naissance', () => {
    expect(imagesAGarder(undefined)).toEqual(imagesDuStade('0-6'));
  });

  it('garde le Stade du Bébé puis le suivant, et le premier pour le Bébé d\'après', () => {
    expect(imagesAGarder('0-6')).toEqual([...imagesDuStade('0-6'), ...imagesDuStade('6-12')]);
    expect(imagesAGarder('18-36')).toEqual([...imagesDuStade('18-36'), ...imagesDuStade('0-6')]);
  });
});
