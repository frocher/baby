import { useEffect, useState } from 'react';
import type { Apparence } from '../../engine';
import { imageDuCalque } from './calques';
import { calquesDuBebe } from './recoloration';

/** Le Bébé hors Case : 4 calques recolorés empilés. */
export function ApercuBebe({ apparence, libelle }: { apparence: Apparence; libelle: string }) {
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    let actuel = true;
    void Promise.all(calquesDuBebe(apparence).map(imageDuCalque)).then((urls) => {
      if (actuel) setImages(urls);
    });
    return () => {
      actuel = false;
    };
  }, [apparence.peau, apparence.cheveux, apparence.yeux]);

  return (
    <div className="apercu-bebe" role="img" aria-label={libelle} data-pret={images.length > 0 || undefined}>
      {images.map((src, i) => (
        <img key={i} src={src} alt="" />
      ))}
    </div>
  );
}
