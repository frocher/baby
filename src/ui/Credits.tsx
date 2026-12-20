import { FormattedMessage } from 'react-intl';
import { CREDITS_SONORES } from '../son';

export function Credits() {
  return (
    <footer className="credits">
      <details>
        <summary>
          <FormattedMessage id="credits.titre" />
        </summary>
        <h2>
          <FormattedMessage id="credits.sons" />
        </h2>
        <ul>
          {CREDITS_SONORES.map((credit) => (
            <li key={credit.id}>
              <a href={credit.url} target="_blank" rel="noreferrer">
                {credit.titre}
              </a>
              {' — '}
              {credit.auteur}
              {' — '}
              <FormattedMessage id={`credits.licence.${credit.licence}`} />
            </li>
          ))}
        </ul>
        <p>
          <FormattedMessage id="credits.berceuse" />
        </p>
        <h2>
          <FormattedMessage id="credits.images" />
        </h2>
        <p>
          <FormattedMessage id="credits.ia" />
        </p>
      </details>
    </footer>
  );
}
