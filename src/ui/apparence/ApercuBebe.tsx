import { useEffect, useState } from 'react';
import type { Apparence, ColorisDeTenue } from '../../engine';
import { imageDuCalque } from './calques';
import { calquesDuBebe, type PoseDuBebe } from './recoloration';

/** Le Bébé hors Case : 4 calques recolorés empilés, dans la pose demandée (Stade et expression). */
export function ApercuBebe({
  apparence,
  libelle,
  coloris,
  pose,
}: {
  apparence: Apparence;
  libelle: string;
  coloris?: ColorisDeTenue;
  pose?: PoseDuBebe;
}) {
  const [images, setImages] = useState<string[]>([]);
  const calques = calquesDuBebe(apparence, coloris, pose);
  const cle = calques.map((c) => [c.fichier, ...c.palette].join('|')).join('/');

  useEffect(() => {
    let actuel = true;
    Promise.all(calques.map(imageDuCalque)).then(
      (urls) => actuel && setImages(urls),
      // Calque absent de la réserve, hors ligne : la description reste lue, sans image.
      () => undefined,
    );
    return () => {
      actuel = false;
    };
  }, [cle]);

  return (
    <div
      className="apercu-bebe"
      role="img"
      aria-label={libelle}
      data-pret={images.length > 0 || undefined}
      data-stade={pose?.stade}
      data-expression={pose?.expression}
    >
      {images.map((src, i) => (
        <img key={i} src={src} alt="" />
      ))}
    </div>
  );
}
