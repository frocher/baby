import { useId } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { collectionComplete, estUnTresor, type EtatPartie } from '../engine';
import { ContenuDeLAlbum } from './EcranAlbum';
import { BulletinDeRentree } from './EcranRentree';
import { valeursDuBebe } from './valeurs';

/** La Famille : les anciens Bébés, leur Album et leur Bulletin, et les Trésors de famille. */
export function EcranFamille({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const { bebes } = partie.famille;
  const tresors = partie.objets.filter(estUnTresor);
  const titreTresors = useId();
  return (
    <main className="famille">
      <h1>
        <FormattedMessage id="famille.titre" />
      </h1>
      {collectionComplete(partie) && (
        <p className="collection-complete" data-testid="collection-complete">
          <FormattedMessage id="famille.collectionComplete" />
        </p>
      )}
      {bebes.length === 0 ? (
        <p>
          <FormattedMessage id="famille.vide" values={valeursDuBebe(partie.bebe)} />
        </p>
      ) : (
        <ul className="famille-bebes">
          {bebes.map((ancien, i) => (
            <li key={i} data-testid="ancien-bebe">
              <h2>{ancien.bebe.prenom}</h2>
              <details>
                <summary>
                  <FormattedMessage id="famille.bulletin" values={{ prenom: ancien.bebe.prenom }} />
                </summary>
                <BulletinDeRentree ancien={ancien} famille={bebes.slice(0, i)} />
              </details>
              <details>
                <summary>
                  <FormattedMessage id="famille.album" values={{ prenom: ancien.bebe.prenom }} />
                </summary>
                <ContenuDeLAlbum souvenirs={ancien} />
              </details>
            </li>
          ))}
        </ul>
      )}
      <section aria-labelledby={titreTresors}>
        <h2 id={titreTresors}>
          <FormattedMessage id="famille.tresors" />
        </h2>
        {tresors.length === 0 ? (
          <p>
            <FormattedMessage id="famille.tresors.aucun" />
          </p>
        ) : (
          <ul className="famille-tresors">
            {tresors.map((tresor) => (
              <li key={tresor}>{intl.formatMessage({ id: `objet.${tresor}` })}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
