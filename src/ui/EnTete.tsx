import { FormattedMessage, useIntl } from 'react-intl';
import { ageDuBebe, type EtatPartie, type Jauges } from '../engine';
import { BoutonSon } from './BoutonSon';
import { valeursHeure } from './heure';

const JAUGES: { nom: keyof Jauges; icone: string }[] = [
  { nom: 'energie', icone: '⚡' },
  { nom: 'satiete', icone: '🍼' },
  { nom: 'proprete', icone: '🫧' },
  { nom: 'amusement', icone: '🧸' },
];

/** L'en-tête des écrans de la partie : le Bébé, l'heure, les Sous, la Météo et les quatre Jauges. */
export function EnTete({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const { bebe, journee, jauges } = partie;
  return (
    <header className="en-tete">
      <div className="identite">
        <h1>{bebe.prenom}</h1>
        <p>
          <FormattedMessage
            id="journee.repere"
            values={{
              age: <FormattedMessage id="bebe.age" values={{ ...ageDuBebe(bebe.ageSemaines), sexe: bebe.sexe }} />,
              heure: (
                <time data-testid="heure-bebe">
                  <FormattedMessage id="heure" values={valeursHeure(journee.minute)} />
                </time>
              ),
            }}
          />
        </p>
        <p className="sous" data-testid="sous">
          <FormattedMessage id="sous.montant" values={{ sous: partie.sous }} />
        </p>
        {journee.meteo && (
          <p className="meteo" data-testid="meteo">
            <FormattedMessage id="meteo.annonce" values={{ meteo: intl.formatMessage({ id: `meteo.${journee.meteo}` }) }} />
          </p>
        )}
      </div>
      <ul className="jauges" aria-label={intl.formatMessage({ id: 'jauges.titre' })}>
        {JAUGES.map(({ nom, icone }) => {
          const pourcentage = Math.round(jauges[nom]);
          const libelle = intl.formatMessage({ id: `jauge.${nom}` });
          return (
            <li key={nom} className="jauge">
              <span aria-hidden="true">{icone}</span>
              <span className="libelle">{libelle}</span>
              <meter min={0} max={100} low={25} high={75} optimum={100} value={pourcentage} aria-hidden="true" />
              <span className="pourcentage">
                <FormattedMessage id="jauge.pourcentage" values={{ pourcentage }} />
              </span>
            </li>
          );
        })}
      </ul>
      <BoutonSon />
    </header>
  );
}
