import { useId, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  ageDuBebe,
  bienEtre,
  epanouissementTotal,
  PRIME_DE_PREMIERE_FOIS,
  type Bebe,
  type Case,
  type EtatPartie,
  type Jauges,
} from '../engine';
import { BoutonSon } from './BoutonSon';
import { ChoixDeSoin } from './ChoixDeSoin';
import { useEcranOrdinateur } from './ecran';
import { valeursHeure } from './heure';
import { InvitationInstallation, RappelExport } from './RappelsSauvegarde';

const JAUGES: { nom: keyof Jauges; icone: string }[] = [
  { nom: 'energie', icone: '⚡' },
  { nom: 'satiete', icone: '🍼' },
  { nom: 'proprete', icone: '🫧' },
  { nom: 'amusement', icone: '🧸' },
];

export function EcranJournee({
  partie,
  ouvrirReglages,
  ouvrirAlbum,
}: {
  partie: EtatPartie;
  ouvrirReglages: () => void;
  ouvrirAlbum: () => void;
}) {
  return (
    <div className="journee">
      <EnTete partie={partie} />
      <Navigation ouvrirReglages={ouvrirReglages} ouvrirAlbum={ouvrirAlbum} />
      <Planche partie={partie} />
      <Soins partie={partie} />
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
      <p className="bilan">
        <FormattedMessage id="bienEtre" values={{ pourcentage: Math.round(bienEtre(jauges)) }} />
        {' · '}
        <FormattedMessage id="epanouissement.total" values={{ total: Math.round(epanouissementTotal(partie.epanouissement)) }} />
      </p>
      <BoutonSon />
    </header>
  );
}

function Planche({ partie }: { partie: EtatPartie }) {
  const { journee, bebe } = partie;
  return (
    <main className="planche" id="planche">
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
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const grande = vignette.premiereFois !== undefined || vignette.anniversaire !== undefined;
  const classes = ['case', grande && 'case-grande', vignette.premiereFois && 'case-premiere-fois', derniere && 'case-derniere'];
  return (
    <li className={classes.filter(Boolean).join(' ')} data-testid="case">
      <RecitatifDeCase vignette={vignette} bebe={bebe} />
      {vignette.expression !== 'content' && (
        <p className={`expression expression-${vignette.expression}`}>
          <FormattedMessage id={`expression.${vignette.expression}`} values={valeurs} />
        </p>
      )}
      <p className="bulle">
        <FormattedMessage id={vignette.bulle} values={valeurs} />
      </p>
      <p className="voix-off">
        <FormattedMessage id={vignette.voixOff} values={valeurs} />
      </p>
    </li>
  );
}

/** Le cartouche d'une Case : l'heure et le Soin, ou le titre d'une Case spéciale. */
export function RecitatifDeCase({ vignette, bebe }: { vignette: Case; bebe: Bebe }) {
  const intl = useIntl();
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  if (vignette.premiereFois) {
    return (
      <p className="recitatif">
        <FormattedMessage
          id="premiereFois.annonce"
          values={{ titre: intl.formatMessage({ id: `premiereFois.${vignette.premiereFois}` }, valeurs) }}
        />{' '}
        <span className="prime">
          <FormattedMessage id="premiereFois.prime" values={{ sous: PRIME_DE_PREMIERE_FOIS }} />
        </span>
      </p>
    );
  }
  if (vignette.anniversaire) {
    return (
      <p className="recitatif">
        <FormattedMessage id="case.anniversaire.titre" values={{ mois: vignette.anniversaire }} />
      </p>
    );
  }
  return (
    <p className="recitatif">
      <FormattedMessage
        id="case.recitatif"
        values={{
          heure: intl.formatMessage({ id: 'heure' }, valeursHeure(vignette.minute)),
          soin: intl.formatMessage({ id: `soin.${vignette.soin}` }),
        }}
      />
    </p>
  );
}

function Navigation({ ouvrirReglages, ouvrirAlbum }: { ouvrirReglages: () => void; ouvrirAlbum: () => void }) {
  const intl = useIntl();
  return (
    <nav className="navigation" aria-label={intl.formatMessage({ id: 'navigation.titre' })}>
      <ul>
        <li>
          <a href="#planche" aria-current="page">
            <FormattedMessage id="ecran.journee" />
          </a>
        </li>
        <li>
          <button type="button" onClick={ouvrirAlbum}>
            <FormattedMessage id="navigation.album" />
          </button>
        </li>
        <li>
          <button type="button" onClick={ouvrirReglages}>
            <FormattedMessage id="reglages.ouvrir" />
          </button>
        </li>
      </ul>
    </nav>
  );
}

/** Sur ordinateur, le panneau de Soins est permanent ; sur mobile, une feuille montante l'ouvre. */
function Soins({ partie }: { partie: EtatPartie }) {
  const ordinateur = useEcranOrdinateur();
  const [ouverte, setOuverte] = useState(false);
  const titre = useId();

  if (ordinateur) {
    return (
      <aside className="soins" aria-labelledby={titre}>
        <h2 id={titre}>
          <FormattedMessage id="soins.titre" />
        </h2>
        <ChoixDeSoin partie={partie} />
      </aside>
    );
  }
  return (
    <>
      {!ouverte && (
        <button type="button" className="ajouter-soin" onClick={() => setOuverte(true)}>
          <FormattedMessage id="soins.ajouter" />
        </button>
      )}
      {ouverte && (
        <div
          className="feuille-soins"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titre}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOuverte(false);
          }}
        >
          <div className="feuille-en-tete">
            <h2 id={titre}>
              <FormattedMessage id="soins.titre" />
            </h2>
            <button type="button" autoFocus onClick={() => setOuverte(false)}>
              <FormattedMessage id="soins.fermer" />
            </button>
          </div>
          <ChoixDeSoin partie={partie} quandFait={() => setOuverte(false)} />
        </div>
      )}
    </>
  );
}
