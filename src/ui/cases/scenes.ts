/** Côté navigateur de la recoloration des scènes : lit la scène et ses masques, la recolore, en fait une image. */
import type { Apparence, ColorisDeTenue } from '../../engine';
import { PALETTES, PALETTES_DE_TENUE, paletteDePeauEnScene, type Palette } from '../apparence/palettes';
import { creerCache, etendrePalette } from '../apparence/recoloration';
import { fichiersDeLaScene, ZONES, type ZoneDeMasque } from './manifeste';
import { recolorerDansLeMasque } from './masques';

function chargerImage(chemin: string): Promise<HTMLImageElement> {
  return new Promise((resoudre, rejeter) => {
    const image = new Image();
    image.onload = () => resoudre(image);
    image.onerror = () => rejeter(new Error(`Image de scène introuvable : ${chemin}`));
    image.src = `${import.meta.env.BASE_URL}${chemin}`;
  });
}

function pixelsDe(image: HTMLImageElement, largeur: number, hauteur: number): ImageData {
  const canevas = document.createElement('canvas');
  canevas.width = largeur;
  canevas.height = hauteur;
  const contexte = canevas.getContext('2d', { willReadFrequently: true });
  if (!contexte) throw new Error('Canevas 2D indisponible');
  contexte.drawImage(image, 0, 0, largeur, hauteur);
  return contexte.getImageData(0, 0, largeur, hauteur);
}

function palettes(apparence: Apparence, coloris: ColorisDeTenue): Record<ZoneDeMasque, Palette> {
  return {
    peau: paletteDePeauEnScene(apparence.peau),
    cheveux: PALETTES.cheveux[apparence.cheveux],
    tenue: PALETTES_DE_TENUE[coloris],
    yeux: PALETTES.yeux[apparence.yeux],
  };
}

async function recolorerScene(cle: string, apparence: Apparence, coloris: ColorisDeTenue): Promise<string> {
  const fichiers = fichiersDeLaScene(cle);
  if (!fichiers) throw new Error(`Scène absente du manifeste : ${cle}`);
  const [scene, ...masques] = await Promise.all([fichiers.scene, ...ZONES.map((zone) => fichiers.masques[zone])].map(chargerImage));
  const { naturalWidth: largeur, naturalHeight: hauteur } = scene!;
  const pixels = pixelsDe(scene!, largeur, hauteur);
  const tons = palettes(apparence, coloris);
  ZONES.forEach((zone, i) => {
    recolorerDansLeMasque(pixels.data, pixelsDe(masques[i]!, largeur, hauteur).data, etendrePalette(tons[zone]));
  });
  const canevas = document.createElement('canvas');
  canevas.width = largeur;
  canevas.height = hauteur;
  canevas.getContext('2d')!.putImageData(pixels, 0, 0);
  const blob = await new Promise<Blob | null>((resoudre) => canevas.toBlob(resoudre, 'image/webp', 0.9));
  if (!blob) throw new Error('Recoloration de la scène impossible');
  return URL.createObjectURL(blob);
}

/** La clé du cache d'une scène recolorée : la scène, l'apparence du Bébé et le Coloris de sa tenue. */
export function cleDeRecoloration(cle: string, apparence: Apparence, coloris: ColorisDeTenue): string {
  return [cle, apparence.peau, apparence.cheveux, apparence.yeux, coloris].join('|');
}

const enCache = creerCache((cleDeCache) => {
  const [cle, peau, cheveux, yeux, coloris] = cleDeCache.split('|') as [
    string,
    Apparence['peau'],
    Apparence['cheveux'],
    Apparence['yeux'],
    ColorisDeTenue,
  ];
  return recolorerScene(cle, { peau, cheveux, yeux }, coloris);
});

/** L'image recolorée d'une scène, calculée une fois par scène, apparence et Coloris de tenue, puis gardée en mémoire. */
export function imageDeLaScene(cle: string, apparence: Apparence, coloris: ColorisDeTenue = 'sauge'): Promise<string> {
  return enCache(cleDeRecoloration(cle, apparence, coloris));
}
