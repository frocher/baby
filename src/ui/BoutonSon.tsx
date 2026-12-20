import { useIntl } from 'react-intl';
import { lecteurSon } from '../son';
import { useReglage } from './reglage';

/** Bouton bascule « Couper le son » : dans l'en-tête de la Journée et dans Réglages. */
export function BoutonSon() {
  const intl = useIntl();
  const [coupe, couper] = useReglage('sonCoupe');
  return (
    <button
      type="button"
      className="bouton-son"
      aria-pressed={coupe}
      title={intl.formatMessage({ id: 'son.couper' })}
      onClick={() => {
        couper(!coupe);
        // Le lecteur suit le réglage ; on le rétablit tout de suite pour faire entendre qu'il revient.
        lecteurSon.couper(!coupe);
        lecteurSon.jouer('son-active');
      }}
    >
      <span aria-hidden="true">{coupe ? '🔇' : '🔊'}</span>
      <span className="visuellement-cache">{intl.formatMessage({ id: 'son.couper' })}</span>
    </button>
  );
}
