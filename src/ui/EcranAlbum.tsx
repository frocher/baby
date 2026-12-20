import { FormattedMessage, useIntl } from 'react-intl';
import {
  ageDuBebe,
  courbeDeCroissance,
  PREMIERES_FOIS,
  premiereFoisEnAvance,
  tailleDuBebe,
  type Bebe,
  type EtatPartie,
  type PremiereFoisVecue,
} from '../engine';
import { RecitatifDeCase } from './EcranJournee';

/** L'Album : les Premières fois avec leur Case, la courbe de croissance, le Doudou préféré s'il est découvert. */
export function EcranAlbum({ partie, fermer }: { partie: EtatPartie; fermer: () => void }) {
  const { bebe } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <main className="album">
      <header>
        <h1>
          <FormattedMessage id="album.titre" values={valeurs} />
        </h1>
        <button type="button" onClick={fermer}>
          <FormattedMessage id="album.retour" />
        </button>
      </header>
      <PremieresFois partie={partie} />
      <CourbeDeCroissance bebe={bebe} />
      {partie.doudouPrefere && (
        <section className="album-doudou" aria-labelledby="album-doudou">
          <h2 id="album-doudou">
            <FormattedMessage id="album.doudou" />
          </h2>
          <p>
            <FormattedMessage id="album.doudou.decouvert" values={{ ...valeurs, doudou: partie.doudouPrefere }} />
          </p>
        </section>
      )}
    </main>
  );
}

/** Les Premières fois vécues avec leur grande Case, puis celles qui viendront, « bientôt ! ». */
function PremieresFois({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const { bebe, premieresFois } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const vecues = new Set(premieresFois.map((p) => p.id));
  const aVenir = PREMIERES_FOIS.filter((id) => !vecues.has(id));
  return (
    <section aria-labelledby="album-premieres-fois">
      <h2 id="album-premieres-fois">
        <FormattedMessage id="album.premieresFois" />
      </h2>
      <ol className="album-premieres-fois">
        {premieresFois.map((vecue) => (
          <PremiereFoisDeLAlbum key={vecue.id} vecue={vecue} bebe={bebe} />
        ))}
      </ol>
      {aVenir.length > 0 && (
        <ul className="album-a-venir">
          {aVenir.map((id) => (
            <li key={id}>
              {intl.formatMessage({ id: `premiereFois.${id}` }, valeurs)}{' '}
              <span className="bientot">
                <FormattedMessage id="album.bientot" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PremiereFoisDeLAlbum({ vecue, bebe }: { vecue: PremiereFoisVecue; bebe: Bebe }) {
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <li className="case case-grande case-premiere-fois" data-testid="album-premiere-fois">
      <RecitatifDeCase vignette={vecue.case} bebe={bebe} />
      <p className="age-premiere-fois">
        <FormattedMessage
          id="album.age"
          values={{
            age: <FormattedMessage id="bebe.age" values={{ ...ageDuBebe(vecue.ageSemaines), sexe: bebe.sexe }} />,
          }}
        />
        {premiereFoisEnAvance(vecue.id, vecue.ageSemaines) && (
          <>
            {' '}
            <strong className="en-avance">
              <FormattedMessage id="album.enAvance" />
            </strong>
          </>
        )}
      </p>
      <p className="bulle">
        <FormattedMessage id={vecue.case.bulle} values={valeurs} />
      </p>
      <p className="voix-off">
        <FormattedMessage id={vecue.case.voixOff} values={valeurs} />
      </p>
    </li>
  );
}

/** Repères du graphique : 36 mois en largeur, de 45 à 100 cm en hauteur. */
const LARGEUR = 156;
const TAILLE_MIN = 45;
const TAILLE_MAX = 100;

function CourbeDeCroissance({ bebe }: { bebe: Bebe }) {
  const intl = useIntl();
  const points = courbeDeCroissance(bebe.ageSemaines);
  const resume = intl.formatMessage(
    { id: 'album.croissance.resume' },
    { taille: Math.round(tailleDuBebe(0)), tailleActuelle: Math.round(tailleDuBebe(bebe.ageSemaines)) },
  );
  const trace = points.map((p) => `${p.ageSemaines},${TAILLE_MAX - p.taille}`).join(' ');
  return (
    <section aria-labelledby="album-croissance">
      <h2 id="album-croissance">
        <FormattedMessage id="album.croissance" />
      </h2>
      <svg
        className="courbe-croissance"
        aria-hidden="true"
        viewBox={`-4 -4 ${LARGEUR + 8} ${TAILLE_MAX - TAILLE_MIN + 8}`}
        preserveAspectRatio="none"
      >
        <rect x={0} y={0} width={LARGEUR} height={TAILLE_MAX - TAILLE_MIN} className="fond-courbe" />
        {[52, 104].map((x) => (
          <line key={x} x1={x} x2={x} y1={0} y2={TAILLE_MAX - TAILLE_MIN} className="repere-courbe" />
        ))}
        <polyline points={trace} className="trace-courbe" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="legende-courbe">{resume}</p>
    </section>
  );
}
