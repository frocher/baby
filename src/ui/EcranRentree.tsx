import { useId, useState, type FormEvent } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  ageDuBebe,
  bulletinDeRentree,
  DOMAINES,
  epanouissementTotal,
  PREMIERES_FOIS,
  premiereFoisEnAvance,
  type AncienBebe,
  type CadeauRecu,
  type Domaine,
  type EtatPartie,
} from '../engine';
import { useJeu } from '../etat/store';
import { ChoixUnique } from './accessibilite/ChoixUnique';
import { CaseDeNaissance } from './EcranAlbum';
import { RappelExport } from './RappelsSauvegarde';

/**
 * La Rentrée, après la scène qui clôt la dernière Journée : « Devine sa Personnalité »,
 * puis le Bulletin et les paquets cadeaux à ouvrir un par un, enfin le Bébé suivant.
 */
export function EcranRentree({ partie, accueillirLeSuivant }: { partie: EtatPartie; accueillirLeSuivant: () => void }) {
  const bulletin = bulletinDeRentree(partie);
  const { bebe } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <main className="rentree">
      <h1>
        <FormattedMessage id="rentree.titre" values={valeurs} />
      </h1>
      {bulletin && partie.rentree?.etape === 'bulletin' ? (
        <>
          <RappelExport partie={partie} />
          <BulletinDeRentree ancien={partie.famille.bebes.at(-1)!} famille={partie.famille.bebes.slice(0, -1)} />
          <Paquets cadeaux={bulletin.cadeaux} ouverts={partie.rentree.paquetsOuverts} />
          {partie.rentree.paquetsOuverts >= bulletin.cadeaux.length && (
            <button type="button" className="principal" onClick={accueillirLeSuivant}>
              <FormattedMessage id="rentree.bebeSuivant" />
            </button>
          )}
        </>
      ) : (
        <Devinette partie={partie} />
      )}
    </main>
  );
}

/** Le Parent indique la Personnalité qu'il suppose, avant la révélation. */
function Devinette({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const deviner = useJeu((s) => s.deviner);
  const [favorise, setFavorise] = useState<Domaine>('curiosite');
  const [freine, setFreine] = useState<Domaine>('hygiene');
  const valeurs = { prenom: partie.bebe.prenom, sexe: partie.bebe.sexe };
  const options = DOMAINES.map((domaine) => ({ valeur: domaine, libelle: intl.formatMessage({ id: `domaine.${domaine}` }) }));
  const memeDomaine = favorise === freine;

  function valider(e: FormEvent) {
    e.preventDefault();
    if (!memeDomaine) void deviner({ favorise, freine });
  }

  return (
    <form className="devinette" onSubmit={valider}>
      <h2>
        <FormattedMessage id="rentree.devinette.titre" values={valeurs} />
      </h2>
      <p>
        <FormattedMessage id="rentree.devinette.consigne" values={valeurs} />
      </p>
      <ChoixUnique titre={<FormattedMessage id="rentree.devinette.favorise" values={valeurs} />} options={options} valeur={favorise} changer={setFavorise} />
      <ChoixUnique titre={<FormattedMessage id="rentree.devinette.freine" values={valeurs} />} options={options} valeur={freine} changer={setFreine} />
      {memeDomaine && (
        <p className="astuce" role="status">
          <FormattedMessage id="rentree.devinette.differents" />
        </p>
      )}
      <button type="submit" className="principal" disabled={memeDomaine}>
        <FormattedMessage id="rentree.devinette.valider" />
      </button>
    </form>
  );
}

/**
 * Le Bulletin de Rentrée d'un Bébé de la Famille : Mention, Épanouissement par Domaine,
 * Premières fois et leur âge, Personnalité révélée et devinette, comparaison, Case de naissance.
 */
export function BulletinDeRentree({ ancien, famille }: { ancien: AncienBebe; famille: readonly AncienBebe[] }) {
  const intl = useIntl();
  const titre = useId();
  const { bebe, bulletin } = ancien;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  const domaine = (d: Domaine) => intl.formatMessage({ id: `domaine.${d}` });
  const vecues = new Map(ancien.premieresFois.map((p) => [p.id, p.ageSemaines]));
  return (
    <section className="bulletin" aria-labelledby={titre} data-testid="bulletin">
      <h2 id={titre}>
        <FormattedMessage id="bulletin.titre" values={valeurs} />
      </h2>
      <p className="mention" data-testid="mention">
        <FormattedMessage id="bulletin.mention" values={{ mention: intl.formatMessage({ id: `mention.${bulletin.mention}` }) }} />{' '}
        <span className="prime">
          <FormattedMessage id="bulletin.prime" values={{ sous: bulletin.prime }} />
        </span>
      </p>
      <h3>
        <FormattedMessage id="bulletin.epanouissement" values={{ total: Math.round(epanouissementTotal(bulletin.epanouissement)) }} />
      </h3>
      <ul className="bulletin-domaines">
        {DOMAINES.map((d) => (
          <li key={d}>
            <FormattedMessage id="bulletin.domaine" values={{ domaine: domaine(d), total: Math.round(bulletin.epanouissement[d]) }} />
          </li>
        ))}
      </ul>
      <h3>
        <FormattedMessage id="bulletin.personnalite" />
      </h3>
      <p data-testid="personnalite">
        <FormattedMessage
          id="bulletin.personnalite.revelee"
          values={{ ...valeurs, favorise: domaine(bulletin.personnalite.favorise), freine: domaine(bulletin.personnalite.freine) }}
        />
      </p>
      <p data-testid="devinette">
        <FormattedMessage
          id={bulletin.devinee ? 'bulletin.devinette.reussie' : 'bulletin.devinette.manquee'}
          values={{ ...valeurs, favorise: domaine(bulletin.devinette.favorise), freine: domaine(bulletin.devinette.freine) }}
        />
      </p>
      <h3>
        <FormattedMessage id="album.premieresFois" />
      </h3>
      <ul className="bulletin-premieres-fois">
        {PREMIERES_FOIS.map((id) => {
          const age = vecues.get(id);
          return (
            <li key={id}>
              {intl.formatMessage({ id: `premiereFois.${id}` }, valeurs)}{' '}
              {age === undefined ? (
                <span className="bientot">
                  <FormattedMessage id="album.bientot" />
                </span>
              ) : (
                <>
                  <FormattedMessage
                    id="album.age"
                    values={{ age: <FormattedMessage id="bebe.age" values={{ ...ageDuBebe(age), sexe: bebe.sexe }} /> }}
                  />
                  {premiereFoisEnAvance(id, age) && (
                    <>
                      {' '}
                      <strong className="en-avance">
                        <FormattedMessage id="album.enAvance" />
                      </strong>
                    </>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
      {famille.length > 0 && (
        <>
          <h3>
            <FormattedMessage id="bulletin.comparaison" />
          </h3>
          <ul className="bulletin-comparaison">
            {famille.map((aine, i) => (
              <li key={i}>
                <FormattedMessage
                  id="bulletin.comparaison.aine"
                  values={{
                    prenom: aine.bebe.prenom,
                    total: Math.round(epanouissementTotal(aine.bulletin.epanouissement)),
                    mention: intl.formatMessage({ id: `mention.${aine.bulletin.mention}` }),
                  }}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      <CaseDeNaissance partie={ancien} />
    </section>
  );
}

/** Les paquets cadeaux, ouverts un par un. */
function Paquets({ cadeaux, ouverts }: { cadeaux: readonly CadeauRecu[]; ouverts: number }) {
  const ouvrir = useJeu((s) => s.ouvrirUnPaquet);
  const titre = useId();
  return (
    <section className="paquets" aria-labelledby={titre}>
      <h2 id={titre}>
        <FormattedMessage id="rentree.paquets" values={{ total: cadeaux.length }} />
      </h2>
      <ol aria-live="polite">
        {cadeaux.slice(0, ouverts).map((cadeau, i) => (
          <li key={i} className="paquet paquet-ouvert" data-testid="cadeau">
            <NomDuCadeau cadeau={cadeau} />
          </li>
        ))}
      </ol>
      {ouverts < cadeaux.length && (
        <button type="button" className="principal paquet-a-ouvrir" onClick={() => void ouvrir()}>
          <span aria-hidden="true">🎁 </span>
          <FormattedMessage id="rentree.ouvrirPaquet" values={{ reste: cadeaux.length - ouverts }} />
        </button>
      )}
    </section>
  );
}

export function NomDuCadeau({ cadeau }: { cadeau: CadeauRecu }) {
  if ('prime' in cadeau) return <FormattedMessage id="cadeau.prime" values={{ sous: cadeau.prime }} />;
  return <FormattedMessage id={`cadeau.${cadeau.id}`} />;
}
