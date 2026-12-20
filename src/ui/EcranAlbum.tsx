import { useEffect, useState } from 'react';
import { FormattedDate, FormattedMessage } from 'react-intl';
import { sceneSpeciale, stadeDuBebe, type EtatPartie } from '../engine';
import { useJeu } from '../etat/store';
import { Illustration } from './cases/Illustration';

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
  const { bebe, naissance } = partie;
  const valeurs = { prenom: bebe.prenom, sexe: bebe.sexe };
  return (
    <article className="case case-naissance format-paysage" data-testid="case-naissance" data-format="paysage">
      <Illustration
        scene={sceneSpeciale({ type: 'naissance' })}
        apparence={naissance.apparence}
        bebe={bebe}
        stade={stadeDuBebe(0)}
        expression="content"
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
          <FormattedMessage id="naissance.case.voixOff" values={valeurs} />
        </p>
      </div>
    </article>
  );
}
