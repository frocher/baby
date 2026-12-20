/** Côté navigateur de la recoloration : lit un calque PNG, le recolore dans un canevas, en fait une image. */
import type { Palette } from './palettes';
import { creerCache, etendrePalette, recolorerPixels, type CalqueColore, type NomDeCalque } from './recoloration';

/** Taille de travail des calques (les sources font 1024 px). */
const TAILLE = 512;

function chargerImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resoudre, rejeter) => {
    const image = new Image();
    image.onload = () => resoudre(image);
    image.onerror = () => rejeter(new Error(`Calque introuvable : ${src}`));
    image.src = src;
  });
}

async function recolorer(calque: NomDeCalque, palette: Palette): Promise<string> {
  const image = await chargerImage(`${import.meta.env.BASE_URL}calques/${calque}.png`);
  const canevas = document.createElement('canvas');
  canevas.width = TAILLE;
  canevas.height = TAILLE;
  const contexte = canevas.getContext('2d', { willReadFrequently: true });
  if (!contexte) throw new Error('Canevas 2D indisponible');
  contexte.drawImage(image, 0, 0, TAILLE, TAILLE);
  const pixels = contexte.getImageData(0, 0, TAILLE, TAILLE);
  recolorerPixels(pixels.data, etendrePalette(palette));
  contexte.putImageData(pixels, 0, 0);
  const blob = await new Promise<Blob | null>((resoudre) => canevas.toBlob(resoudre, 'image/png'));
  if (!blob) throw new Error('Recoloration impossible');
  return URL.createObjectURL(blob);
}

const enCache = creerCache((cle) => {
  const [calque, ...tons] = cle.split('|');
  return recolorer(calque as NomDeCalque, tons as unknown as Palette);
});

/** L'image recolorée d'un calque, calculée une fois par palette puis gardée en mémoire. */
export function imageDuCalque({ calque, palette }: CalqueColore): Promise<string> {
  return enCache([calque, ...palette].join('|'));
}
