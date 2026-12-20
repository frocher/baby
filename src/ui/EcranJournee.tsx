import { FormattedMessage, useIntl } from 'react-intl';
import {
  dureeDuSoin,
  SOINS_DISPONIBLES,
  soinPossible,
  type Case,
  type EtatPartie,
  type Jauges,
} from '../engine';
import { useJeu } from '../etat/store';
import { valeursHeure } from './heure';

const JAUGES: { nom: keyof Jauges; icone: string }[] = [
  { nom: 'energie', icone: '⚡' },
  { nom: 'satiete', icone: '🍼' },
  { nom: 'proprete', icone: '🫧' },
  { nom: 'amusement', icone: '🧸' },
];

export function EcranJournee({ partie }: { partie: EtatPartie }) {
  return (
    <div className="journee">
      <EnTete partie={partie} />
      <Planche partie={partie} />
      <PanneauSoins partie={partie} />
    </div>
  );
}

function EnTete({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const { bebe, journee, jauges } = partie;
  return (
    <header className="en-tete">
      <div className="identite">
        <h1>{bebe.prenom}</h1>
        <p>
          <FormattedMessage id="bebe.age" values={{ semaines: bebe.ageSemaines, sexe: bebe.sexe }} />
          {' · '}
          <time data-testid="heure-bebe">
            <FormattedMessage id="heure" values={valeursHeure(journee.minute)} />
          </time>
        </p>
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
    </header>
  );
}

function Planche({ partie }: { partie: EtatPartie }) {
  const { journee, bebe } = partie;
  return (
    <main className="planche">
      <h2>
        <FormattedMessage id="planche.titre" />
      </h2>
      {journee.planche.length === 0 ? (
        <p className="planche-vide">
          <FormattedMessage id="planche.vide" />
        </p>
      ) : (
        <ol className="cases" aria-live="polite">
          {journee.planche.map((c, i) => (
            <VueCase key={i} c={c} derniere={i === journee.planche.length - 1} prenom={bebe.prenom} sexe={bebe.sexe} />
          ))}
        </ol>
      )}
      {journee.terminee && (
        <p className="fin-journee" role="status">
          <FormattedMessage id="journee.finie" values={{ prenom: bebe.prenom }} />
        </p>
      )}
    </main>
  );
}

function VueCase({ c, derniere, prenom, sexe }: { c: Case; derniere: boolean; prenom: string; sexe: string }) {
  const intl = useIntl();
  const valeurs = { prenom, sexe };
  return (
    <li className={derniere ? 'case case-derniere' : 'case'} data-testid="case">
      <p className="recitatif">
        <FormattedMessage
          id="case.recitatif"
          values={{
            heure: intl.formatMessage({ id: 'heure' }, valeursHeure(c.minute)),
            soin: intl.formatMessage({ id: `soin.${c.soin}` }),
          }}
        />
      </p>
      <p className="bulle">
        <FormattedMessage id={c.bulle} values={valeurs} />
      </p>
      <p className="voix-off">
        <FormattedMessage id={c.voixOff} values={valeurs} />
      </p>
    </li>
  );
}

function PanneauSoins({ partie }: { partie: EtatPartie }) {
  const soigner = useJeu((s) => s.soigner);
  return (
    <nav className="soins" aria-labelledby="titre-soins">
      <h2 id="titre-soins">
        <FormattedMessage id="soins.titre" />
      </h2>
      <ul>
        {SOINS_DISPONIBLES.map((soin) => (
          <li key={soin}>
            <button type="button" disabled={!soinPossible(partie, soin)} onClick={() => void soigner(soin)}>
              <span className="nom-soin">
                <FormattedMessage id={`soin.${soin}`} />
              </span>
              <span className="duree-soin">
                <FormattedMessage id="soin.duree" values={{ duree: dureeDuSoin(soin) }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
