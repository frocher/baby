import { FormattedMessage, useIntl } from 'react-intl';
import { create } from 'zustand';

/** Les écrans du jeu (spec, section 11) ; Album, Famille et Réglages viendront s'y ajouter. */
export type Ecran = 'journee' | 'boutique';

const ECRANS: readonly Ecran[] = ['journee', 'boutique'];

/** L'écran affiché : un état d'interface, ni sauvegardé ni connu du moteur. */
export const useEcran = create<{ ecran: Ecran; afficher: (ecran: Ecran) => void }>((setState) => ({
  ecran: 'journee',
  afficher: (ecran) => setState({ ecran }),
}));

/** Barre d'onglets en bas sur mobile, rail à gauche sur ordinateur. */
export function Navigation() {
  const intl = useIntl();
  const { ecran: courant, afficher } = useEcran();
  return (
    <nav className="navigation" aria-label={intl.formatMessage({ id: 'navigation.titre' })}>
      <ul>
        {ECRANS.map((ecran) => (
          <li key={ecran}>
            <button
              type="button"
              aria-current={ecran === courant ? 'page' : undefined}
              onClick={() => {
                afficher(ecran);
                window.scrollTo({ top: 0 });
              }}
            >
              <FormattedMessage id={`ecran.${ecran}`} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
