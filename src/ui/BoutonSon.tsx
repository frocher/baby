import { useIntl } from 'react-intl';
import { useJeu } from '../etat/store';
import { lecteurSon } from '../son';

/**
 * Bouton bascule « Couper le son » : dans l'en-tête de la Journée et dans Réglages.
 * Il montre le réglage déjà enregistré : recharger aussitôt après un toucher garde le choix.
 */
export function BoutonSon() {
  const intl = useIntl();
  const coupe = useJeu((s) => s.preferences.reglages.sonCoupe);
  const modifierReglages = useJeu((s) => s.modifierReglages);
  const couper = (sonCoupe: boolean) => void modifierReglages({ sonCoupe });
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
