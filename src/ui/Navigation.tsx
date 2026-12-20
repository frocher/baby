import { FormattedMessage, useIntl } from 'react-intl';

export type Ecran = 'journee' | 'boutique' | 'album' | 'famille' | 'reglages' | 'rentree';

const ECRANS: { ecran: Ecran; libelle: string }[] = [
  { ecran: 'journee', libelle: 'navigation.journee' },
  { ecran: 'boutique', libelle: 'navigation.boutique' },
  { ecran: 'album', libelle: 'navigation.album' },
  { ecran: 'famille', libelle: 'navigation.famille' },
  { ecran: 'reglages', libelle: 'reglages.ouvrir' },
];

export function Navigation({ ecran, onChange }: { ecran: Ecran; onChange: (ecran: Ecran) => void }) {
  const intl = useIntl();
  return (
    <nav className="navigation" aria-label={intl.formatMessage({ id: 'navigation.titre' })}>
      <ul>
        {ECRANS.map(({ ecran: nom, libelle }) => (
          <li key={nom}>
            <button type="button" aria-current={ecran === nom ? 'page' : undefined} onClick={() => onChange(nom)}>
              <FormattedMessage id={libelle} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
