import { FormattedMessage, useIntl } from 'react-intl';
import {
  ageDuBebe,
  dureeDuSoin,
  SOINS_DISPONIBLES,
  soinPossible,
  type Bebe,
  type Case,
  type EtatPartie,
  type Jauges,
} from '../engine';
import { useJeu } from '../etat/store';
import { valeursHeure } from './heure';
import { InvitationInstallation, RappelExport } from './RappelsSauvegarde';

const JAUGES: { nom: keyof Jauges; icone: string }[] = [
  { nom: 'energie', icone: '⚡' },
  { nom: 'satiete', icone: '🍼' },
  { nom: 'proprete', icone: '🫧' },
  { nom: 'amusement', icone: '🧸' },
];

export function EcranJournee({ partie, ouvrirReglages }: { partie: EtatPartie; ouvrirReglages: () => void }) {
  return (
    <div className="journee">
      <EnTete partie={partie} ouvrirReglages={ouvrirReglages} />
      <Planche partie={partie} />
      <PanneauSoins partie={partie} />
    </div>
  );
}

function EnTete({ partie, ouvrirReglages }: { partie: EtatPartie; ouvrirReglages: () => void }) {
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
      <button type="button" className="ouvrir-reglages" onClick={ouvrirReglages}>
        <FormattedMessage id="reglages.ouvrir" />
      </button>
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
      <RappelExport partie={partie} />
      {journee.journal.length === 0 && (
        <p className="planche-vide">
          <FormattedMessage id="planche.vide" />
        </p>
      )}
      {/* Toujours montée, même vide : une région live insérée déjà remplie n'est pas annoncée. */}
      <ol className="cases" aria-live="polite">
        {journee.journal.map((vignette, i) => (
          <VueCase key={i} vignette={vignette} derniere={i === journee.journal.length - 1} bebe={bebe} />
        ))}
      </ol>
      {journee.terminee && (
        <p className="fin-journee" role="status">
          <FormattedMessage id="journee.finie" values={{ prenom: bebe.prenom }} />
        </p>
      )}
      <InvitationInstallation partie={partie} />
    </main>
  );
}

function VueCase({ vignette, derniere, bebe }: { vignette: Case; derniere: boolean; bebe: Bebe }) {
  const intl = useIntl();
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <li className={derniere ? 'case case-derniere' : 'case'} data-testid="case">
      <p className="recitatif">
        <FormattedMessage
          id="case.recitatif"
          values={{
            heure: intl.formatMessage({ id: 'heure' }, valeursHeure(vignette.minute)),
            soin: intl.formatMessage({ id: `soin.${vignette.soin}` }),
          }}
        />
      </p>
      <p className="bulle">
        <FormattedMessage id={vignette.bulle} values={valeurs} />
      </p>
      <p className="voix-off">
        <FormattedMessage id={vignette.voixOff} values={valeurs} />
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
