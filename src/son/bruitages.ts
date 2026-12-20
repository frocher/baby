/**
 * Catalogue des Bruitages et de leurs sources.
 * Tous les fichiers viennent de packs Kenney sous licence CC0, convertis en MP3 mono
 * (sans autre retouche). Aucun cri ni pleur de bébé.
 */

export interface CreditSonore {
  id: string;
  titre: string;
  auteur: string;
  url: string;
  /** Code traduit par l'interface (`credits.licence.<code>`). */
  licence: 'cc0' | 'domaine-public';
}

export const CREDITS_SONORES = [
  {
    id: 'kenney-interface-sounds',
    titre: 'Interface Sounds',
    auteur: 'Kenney (kenney.nl)',
    url: 'https://kenney.nl/assets/interface-sounds',
    licence: 'cc0',
  },
  {
    id: 'kenney-rpg-audio',
    titre: 'RPG Audio',
    auteur: 'Kenney (kenney.nl)',
    url: 'https://kenney.nl/assets/rpg-audio',
    licence: 'cc0',
  },
  {
    id: 'kenney-music-jingles',
    titre: 'Music Jingles',
    auteur: 'Kenney (kenney.nl)',
    url: 'https://kenney.nl/assets/music-jingles',
    licence: 'cc0',
  },
  {
    id: 'berceuse',
    titre: 'Wiegenlied, op. 49 n° 4',
    auteur: 'Johannes Brahms (1868)',
    url: 'https://imslp.org/wiki/5_Lieder,_Op.49_(Brahms,_Johannes)',
    licence: 'domaine-public',
    // Air transposé et simplifié, synthétisé par Web Audio : aucun enregistrement, aucune IA.
  },
] as const satisfies readonly CreditSonore[];

type SourceId = (typeof CREDITS_SONORES)[number]['id'];

interface Bruitage {
  /** Chemin relatif à la racine publique (base Vite `./`). */
  fichier: string;
  source: Exclude<SourceId, 'berceuse'>;
  /** Nom du fichier dans l'archive d'origine. */
  original: string;
}

export const BRUITAGES = {
  'case-pose': { fichier: 'sons/case-pose.mp3', source: 'kenney-interface-sounds', original: 'drop_002.ogg' },
  'page-tourne': { fichier: 'sons/page-tourne.mp3', source: 'kenney-rpg-audio', original: 'bookFlip2.ogg' },
  'album-ouvre': { fichier: 'sons/album-ouvre.mp3', source: 'kenney-rpg-audio', original: 'bookOpen.ogg' },
  'album-ferme': { fichier: 'sons/album-ferme.mp3', source: 'kenney-rpg-audio', original: 'bookClose.ogg' },
  achat: { fichier: 'sons/achat.mp3', source: 'kenney-rpg-audio', original: 'handleCoins.ogg' },
  sous: { fichier: 'sons/sous.mp3', source: 'kenney-rpg-audio', original: 'handleCoins2.ogg' },
  'premiere-fois': {
    fichier: 'sons/premiere-fois.mp3',
    source: 'kenney-music-jingles',
    original: 'Steel jingles/jingles_STEEL04.ogg',
  },
  'paquet-cadeau': { fichier: 'sons/paquet-cadeau.mp3', source: 'kenney-rpg-audio', original: 'cloth2.ogg' },
  imprevu: { fichier: 'sons/imprevu.mp3', source: 'kenney-interface-sounds', original: 'question_001.ogg' },
  'petit-bonheur': {
    fichier: 'sons/petit-bonheur.mp3',
    source: 'kenney-interface-sounds',
    original: 'confirmation_001.ogg',
  },
  bouton: { fichier: 'sons/bouton.mp3', source: 'kenney-interface-sounds', original: 'click_002.ogg' },
  'son-active': { fichier: 'sons/son-active.mp3', source: 'kenney-interface-sounds', original: 'toggle_001.ogg' },
  'onomatopee-plop': {
    fichier: 'sons/onomatopee-plop.mp3',
    source: 'kenney-interface-sounds',
    original: 'pluck_001.ogg',
  },
  'onomatopee-ploc': {
    fichier: 'sons/onomatopee-ploc.mp3',
    source: 'kenney-interface-sounds',
    original: 'pluck_002.ogg',
  },
  'onomatopee-ding': {
    fichier: 'sons/onomatopee-ding.mp3',
    source: 'kenney-interface-sounds',
    original: 'glass_002.ogg',
  },
  'onomatopee-boing': {
    fichier: 'sons/onomatopee-boing.mp3',
    source: 'kenney-interface-sounds',
    original: 'bong_001.ogg',
  },
} as const satisfies Record<string, Bruitage>;

export type BruitageId = keyof typeof BRUITAGES;
