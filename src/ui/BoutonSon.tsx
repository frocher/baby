import { useIntl } from 'react-intl';
import { lecteurSon, useSonCoupe } from '../son';

/** Bouton bascule « Couper le son » : dans l'en-tête de la Journée et dans Réglages. */
export function BoutonSon() {
  const intl = useIntl();
  const coupe = useSonCoupe();
  return (
    <button
      type="button"
      className="bouton-son"
      aria-pressed={coupe}
      title={intl.formatMessage({ id: 'son.couper' })}
      onClick={() => {
        lecteurSon.basculer();
        lecteurSon.jouer('son-active');
      }}
    >
      <span aria-hidden="true">{coupe ? '🔇' : '🔊'}</span>
      <span className="visuellement-cache">{intl.formatMessage({ id: 'son.couper' })}</span>
    </button>
  );
}
