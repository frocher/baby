import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import type { Apparence, Bebe, Stade } from '../../engine';
import { ApercuBebe } from '../apparence/ApercuBebe';
import { couleurDuFilet, type ExpressionDeCalque } from './filet';
import { fichiersDeLaScene } from './manifeste';
import { imageDeLaScene } from './scenes';

interface Props {
  scene: string | undefined;
  apparence: Apparence;
  bebe: Bebe;
  stade: Stade;
  expression: ExpressionDeCalque;
  /** Clé du libellé du Bébé en calques, si la scène manque. */
  libelleDuFilet?: string;
}

/** L'image d'une Case : sa scène recolorée, ou le filet de sécurité si elle manque. */
export function Illustration({ scene, apparence, bebe, stade, expression, libelleDuFilet = 'scene.filet' }: Props) {
  const intl = useIntl();
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const fichiers = fichiersDeLaScene(scene);
  const [image, setImage] = useState<{ cle: string; src: string }>();
  const cleDeRendu = scene && fichiers ? [scene, apparence.peau, apparence.cheveux, apparence.yeux].join('|') : undefined;
  const [manquante, setManquante] = useState<string>();

  useEffect(() => {
    if (!scene || !cleDeRendu) return;
    let actuel = true;
    imageDeLaScene(scene, apparence).then(
      (src) => actuel && setImage({ cle: cleDeRendu, src }),
      () => actuel && setManquante(cleDeRendu),
    );
    return () => {
      actuel = false;
    };
  }, [cleDeRendu]);

  if (fichiers && manquante !== cleDeRendu) {
    const src = image && image.cle === cleDeRendu ? image.src : undefined;
    const description = intl.formatMessage({ id: fichiers.description }, valeurs);
    return (
      <div className="illustration">
        {/* La description est lue dès la pose de la Case, avant même que la scène soit recolorée. */}
        {src ? (
          <img className="scene" src={src} alt={description} />
        ) : (
          <span role="img" aria-label={description} />
        )}
      </div>
    );
  }
  return (
    <div className="illustration filet" data-testid="filet" data-expression={expression} style={{ backgroundColor: couleurDuFilet(scene, stade) }}>
      <ApercuBebe apparence={apparence} libelle={intl.formatMessage({ id: libelleDuFilet }, valeurs)} />
    </div>
  );
}
