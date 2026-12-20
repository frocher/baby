import { FormattedMessage, useIntl } from 'react-intl';

export type Ecran = 'journee' | 'album' | 'reglages';

const ECRANS: Ecran[] = ['journee', 'album', 'reglages'];

export function Navigation({ ecran, onChange }: { ecran: Ecran; onChange: (ecran: Ecran) => void }) {
  const intl = useIntl();
  return (
    <nav className="navigation" aria-label={intl.formatMessage({ id: 'navigation.titre' })}>
      <ul>
        {ECRANS.map((nom) => (
          <li key={nom}>
            <button type="button" aria-current={ecran === nom ? 'page' : undefined} onClick={() => onChange(nom)}>
              <FormattedMessage id={`navigation.${nom}`} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
