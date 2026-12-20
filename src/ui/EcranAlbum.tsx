import { useEffect, useState } from 'react';
import { FormattedDate, FormattedMessage, useIntl } from 'react-intl';
import type { EtatPartie } from '../engine';
import { useJeu } from '../etat/store';
import { ApercuBebe } from './apparence/ApercuBebe';

export function EcranAlbum({ partie }: { partie: EtatPartie }) {
  const visiter = useJeu((s) => s.visiter);
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  const [replique, setReplique] = useState<string>();
  const { bebe } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };

  useEffect(() => {
    void visiter('album').then((cle) => {
      if (cle) setReplique(cle);
    });
  }, [visiter]);

  return (
    <main className="album">
      <h1>
        <FormattedMessage id="album.titre" values={valeurs} />
      </h1>
      {replique && guidageMamie && (
        <p className="mamie-replique" role="status">
          <FormattedMessage id={replique} values={valeurs} />
        </p>
      )}
      <CaseDeNaissance partie={partie} />
    </main>
  );
}

/** La Case de naissance : en tête de l'Album, jamais dans la Planche. */
function CaseDeNaissance({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const { bebe, naissance } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <article className="case case-naissance" data-testid="case-naissance">
      {naissance.date && (
        <p className="recitatif">
          <FormattedMessage
            id="naissance.case.recitatif"
            values={{ date: <FormattedDate value={`${naissance.date}T12:00:00`} day="numeric" month="long" year="numeric" /> }}
          />
        </p>
      )}
      <ApercuBebe apparence={naissance.apparence} libelle={intl.formatMessage({ id: 'naissance.apercu' }, valeurs)} />
      <p className="bulle bulle-cri">
        <FormattedMessage id={naissance.cri} values={valeurs} />
      </p>
      <p className="voix-off">
        <FormattedMessage id="naissance.case.voixOff" values={valeurs} />
      </p>
    </article>
  );
}
