import { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { APPARENCE_PAR_DEFAUT, stadeDe, type Apparence, type Bebe, type ColorisDeTenue, type EtatPartie, type Stade } from '../../engine';
import { ApercuBebe } from '../apparence/ApercuBebe';
import { colorisPorte } from '../apparence/palettes';
import { couleurDuFilet, type ExpressionDeCalque } from './filet';
import { fichiersDeLaScene } from './manifeste';
import { cleDeRecoloration, imageDeLaScene } from './scenes';
import { valeursDuBebe } from '../valeurs';

/** Ce qu'il faut pour dessiner le Bébé : qui il est, son apparence, sa tenue et son Stade. */
export interface PortraitDuBebe {
  bebe: Pick<Bebe, 'prenom' | 'sexe'>;
  apparence: Apparence;
  /** Le Coloris de la tenue portée ; « sauge » par défaut. */
  coloris?: ColorisDeTenue;
  stade: Stade;
}

/** Le Bébé de la partie, tel qu'il est aujourd'hui. */
export function portraitDe(partie: EtatPartie): PortraitDuBebe {
  return { bebe: partie.bebe, apparence: partie.naissance.apparence, coloris: colorisPorte(partie), stade: stadeDe(partie) };
}

interface Props {
  scene: string | undefined;
  /** Le Bébé à dessiner ; aucun avant la Naissance (« C'est le grand jour »). */
  portrait?: PortraitDuBebe;
  expression: ExpressionDeCalque;
  /** Clé du libellé du Bébé en calques, s'il n'y a pas de scène du tout. */
  libelleDuFilet?: string;
}

/** L'image d'une Case : sa scène recolorée, ou le filet de sécurité si elle manque. */
export function Illustration({ scene, portrait, expression, libelleDuFilet = 'scene.filet' }: Props) {
  const intl = useIntl();
  const { bebe, apparence = APPARENCE_PAR_DEFAUT, coloris = 'sauge', stade = '0-6' } = portrait ?? {};
  const valeurs = bebe && valeursDuBebe(bebe);
  const fichiers = fichiersDeLaScene(scene);
  const [image, setImage] = useState<{ cle: string; src: string }>();
  const cleDeRendu = scene && fichiers ? cleDeRecoloration(scene, apparence, coloris) : undefined;
  const [manquante, setManquante] = useState<string>();
  // La description de la scène est lue même quand le filet la remplace (spec §14).
  const description = intl.formatMessage({ id: scene ? `scene.${scene}` : libelleDuFilet }, valeurs);

  useEffect(() => {
    if (!scene || !cleDeRendu) return;
    let actuel = true;
    imageDeLaScene(scene, apparence, coloris).then(
      (src) => actuel && setImage({ cle: cleDeRendu, src }),
      () => actuel && setManquante(cleDeRendu),
    );
    return () => {
      actuel = false;
    };
  }, [cleDeRendu]);

  if (fichiers && manquante !== cleDeRendu) {
    const src = image && image.cle === cleDeRendu ? image.src : undefined;
    return (
      <div className="illustration">
        {/* La description est lue dès la pose de la Case, avant même que la scène soit recolorée. */}
        {src ? <img className="scene" src={src} alt={description} /> : <span role="img" aria-label={description} />}
      </div>
    );
  }
  return (
    <div className="illustration filet" data-testid="filet" data-expression={expression} style={{ backgroundColor: couleurDuFilet(scene, stade) }}>
      {portrait ? (
        <ApercuBebe apparence={apparence} coloris={coloris} pose={{ stade, expression }} libelle={description} />
      ) : (
        <span role="img" aria-label={description} />
      )}
    </div>
  );
}
