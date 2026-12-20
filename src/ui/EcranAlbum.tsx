import { useEffect, useId } from 'react';
import { FormattedDate, FormattedMessage, useIntl } from 'react-intl';
import {
  ageDuBebe,
  courbeDeCroissance,
  PREMIERES_FOIS,
  premiereFoisEnAvance,
  sceneSpeciale,
  stadeDuBebe,
  tailleDuBebe,
  voixOffDeNaissance,
  type Apparence,
  type Bebe,
  type EtatPartie,
  type PremiereFoisVecue,
} from '../engine';
import { lecteurSon } from '../son';
import { RepliqueDeMamie } from './Mamie';
import { Illustration } from './cases/Illustration';
import { RecitatifDeCase } from './EcranJournee';

export function EcranAlbum({ partie }: { partie: EtatPartie }) {
  // L'Album s'ouvre et se ferme comme un livre.
  useEffect(() => {
    lecteurSon.jouer('album-ouvre');
    return () => lecteurSon.jouer('album-ferme');
  }, []);
  const { bebe } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };

  return (
    <main className="album">
      <h1>
        <FormattedMessage id="album.titre" values={valeurs} />
      </h1>
      <RepliqueDeMamie partie={partie} lieu="album" />
      <ContenuDeLAlbum souvenirs={partie} />
    </main>
  );
}

/** Ce que l'Album garde d'un Bébé : celui d'aujourd'hui, ou un ancien Bébé de la Famille. */
export type SouvenirsDuBebe = Pick<EtatPartie, 'bebe' | 'naissance' | 'premieresFois' | 'souvenirs' | 'doudouPrefereDecouvert'>;

/** Le contenu de l'Album : Case de naissance, Premières fois, souvenirs, courbe de croissance, Doudou préféré. */
export function ContenuDeLAlbum({ souvenirs }: { souvenirs: SouvenirsDuBebe }) {
  const { bebe } = souvenirs;
  const intl = useIntl();
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const titreDoudou = useId();
  return (
    <>
      <CaseDeNaissance partie={souvenirs} />
      <PremieresFois partie={souvenirs} />
      <PetitsBonheursDeLAlbum partie={souvenirs} />
      <CourbeDeCroissance bebe={bebe} />
      {souvenirs.doudouPrefereDecouvert && (
        <section className="album-doudou" aria-labelledby={titreDoudou}>
          <h2 id={titreDoudou}>
            <FormattedMessage id="album.doudou" />
          </h2>
          <p>
            <FormattedMessage id="album.doudou.decouvert" values={{ ...valeurs, doudou: intl.formatMessage({ id: `objet.${souvenirs.doudouPrefereDecouvert}` }) }} />
          </p>
        </section>
      )}
    </>
  );
}

/** La Case de naissance : en tête de l'Album, jamais dans la Planche ; elle se revoit dans le Bulletin de Rentrée. */
export function CaseDeNaissance({ partie }: { partie: Pick<EtatPartie, 'bebe' | 'naissance'> }) {
  const { bebe, naissance } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <article className="case case-naissance format-paysage" data-testid="case-naissance" data-format="paysage">
      <Illustration
        scene={sceneSpeciale({ type: 'naissance' })}
        portrait={{ bebe, apparence: naissance.apparence, stade: stadeDuBebe(0) }}
        expression="content"
        libelleDuFilet="naissance.apercu"
      />
      <div className="texte-case">
        {naissance.date && (
          <p className="recitatif">
            <FormattedMessage
              id="naissance.case.recitatif"
              values={{ date: <FormattedDate value={`${naissance.date}T12:00:00`} day="numeric" month="long" year="numeric" /> }}
            />
          </p>
        )}
        <p className="bulle bulle-cri">
          <FormattedMessage id={naissance.cri} values={valeurs} />
        </p>
        <p className="voix-off">
          <FormattedMessage id={voixOffDeNaissance(naissance)} values={valeurs} />
        </p>
      </div>
    </article>
  );
}

/** Les Premières fois vécues avec leur grande Case, puis celles qui viendront, « bientôt ! ». */
function PremieresFois({ partie }: { partie: Pick<EtatPartie, 'bebe' | 'naissance' | 'premieresFois'> }) {
  const intl = useIntl();
  const { bebe, premieresFois } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const vecues = new Set(premieresFois.map((p) => p.id));
  const aVenir = PREMIERES_FOIS.filter((id) => !vecues.has(id));
  const titre = useId();
  return (
    <section aria-labelledby={titre}>
      <h2 id={titre}>
        <FormattedMessage id="album.premieresFois" />
      </h2>
      <ol className="album-premieres-fois">
        {premieresFois.map((vecue) => (
          <PremiereFoisDeLAlbum key={vecue.id} vecue={vecue} bebe={bebe} apparence={partie.naissance.apparence} />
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

function PremiereFoisDeLAlbum({ vecue, bebe, apparence }: { vecue: PremiereFoisVecue; bebe: Bebe; apparence: Apparence }) {
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <li className="case case-grande case-premiere-fois format-paysage" data-testid="album-premiere-fois" data-format="paysage">
      <div className="texte-case">
        <RecitatifDeCase vignette={vecue.case} bebe={bebe} />
        <Illustration
          scene={vecue.case.scene}
          portrait={{ bebe, apparence, stade: stadeDuBebe(vecue.ageSemaines) }}
          expression="content"
        />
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
      </div>
    </li>
  );
}

/** Les souvenirs : le premier Petit bonheur de chaque sorte, avec sa Case et son âge. */
function PetitsBonheursDeLAlbum({ partie }: { partie: Pick<EtatPartie, 'bebe' | 'naissance' | 'souvenirs'> }) {
  const { bebe, souvenirs } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const titre = useId();
  return (
    <section aria-labelledby={titre}>
      <h2 id={titre}>
        <FormattedMessage id="album.souvenirs" />
      </h2>
      {souvenirs.length === 0 ? (
        <p className="album-vide">
          <FormattedMessage id="album.souvenirs.aucun" values={valeurs} />
        </p>
      ) : (
        <ol className="album-souvenirs">
          {souvenirs.map(({ ageSemaines, case: vignette }) => (
            <li key={vignette.evenement} className="case case-illustree format-portrait" data-testid="album-souvenir" data-format="portrait">
              <div className="texte-case">
                <RecitatifDeCase vignette={vignette} bebe={bebe} />
                <Illustration
                  scene={vignette.scene}
                  portrait={{ bebe, apparence: partie.naissance.apparence, stade: stadeDuBebe(ageSemaines) }}
                  expression="content"
                />
                <p className="age-premiere-fois">
                  <FormattedMessage
                    id="album.age"
                    values={{ age: <FormattedMessage id="bebe.age" values={{ ...ageDuBebe(ageSemaines), sexe: bebe.sexe }} /> }}
                  />
                </p>
                <p className="bulle">
                  <FormattedMessage id={vignette.bulle} values={valeurs} />
                </p>
                <p className="voix-off">
                  <FormattedMessage id={vignette.voixOff} values={valeurs} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Repères du graphique : 36 mois en largeur, de 45 à 100 cm en hauteur. */
const LARGEUR = 156;
const TAILLE_MIN = 45;
const TAILLE_MAX = 100;

function CourbeDeCroissance({ bebe }: { bebe: Bebe }) {
  const intl = useIntl();
  const points = courbeDeCroissance(bebe.ageSemaines);
  const titre = useId();
  const resume = intl.formatMessage(
    { id: 'album.croissance.resume' },
    { taille: Math.round(tailleDuBebe(0)), tailleActuelle: Math.round(tailleDuBebe(bebe.ageSemaines)) },
  );
  const trace = points.map((p) => `${p.ageSemaines},${TAILLE_MAX - p.taille}`).join(' ');
  return (
    <section aria-labelledby={titre}>
      <h2 id={titre}>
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
