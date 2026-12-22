import { useState, type FormEvent } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  APPARENCE_PAR_DEFAUT,
  CHEVEUX,
  cheveuxDisponibles,
  type EtatPartie,
  PEAUX,
  proposerPrenom,
  surprendre,
  YEUX,
  type Apparence,
  type Sexe,
} from '../engine';
import { graineAleatoire } from '../etat/hasard';
import { useJeu } from '../etat/store';
import { ApercuBebe } from './apparence/ApercuBebe';
import type { PoseDuBebe } from './apparence/recoloration';
import { PALETTES } from './apparence/palettes';

/** À la Naissance, le Bébé est un nouveau-né : les calques du premier Stade. */
const NOUVEAU_NE: PoseDuBebe = { stade: '0-6', expression: 'content' };

/**
 * Un seul écran : le Bébé recoloré en direct, ses nuanciers, son prénom et son sexe, puis la confirmation.
 * Pour un Bébé suivant (`partie` après la Rentrée), les Coloris de cheveux reçus en Cadeau s'ajoutent au nuancier.
 */
export function EcranNaissance({ partie }: { partie?: EtatPartie } = {}) {
  const NUANCIERS = [
    { famille: 'peau', choix: PEAUX },
    { famille: 'cheveux', choix: partie ? cheveuxDisponibles(partie) : CHEVEUX },
    { famille: 'yeux', choix: YEUX },
  ] as const;
  const intl = useIntl();
  const faireNaitre = useJeu((s) => s.faireNaitre);
  const [prenom, setPrenom] = useState('');
  const [sexe, setSexe] = useState<Sexe>('fille');
  const [apparence, setApparence] = useState<Apparence>(APPARENCE_PAR_DEFAUT);
  const [aConfirmer, setAConfirmer] = useState(false);

  const nettoye = prenom.trim();
  const valeurs = { prenom: nettoye, sexe };

  function valider(e: FormEvent) {
    e.preventDefault();
    if (nettoye) setAConfirmer(true);
  }

  function surprendsMoi() {
    const tirage = surprendre(graineAleatoire(), NUANCIERS[1].choix);
    setPrenom(tirage.prenom);
    setSexe(tirage.sexe);
    setApparence(tirage.apparence);
  }

  if (aConfirmer) {
    return (
      <main className="naissance">
        <section className="confirmation" role="alertdialog" aria-labelledby="titre-confirmation" aria-describedby="detail-confirmation">
          <ApercuBebe apparence={apparence} pose={NOUVEAU_NE} libelle={intl.formatMessage({ id: 'naissance.apercu' }, valeurs)} />
          <h1 id="titre-confirmation">
            <FormattedMessage id="naissance.confirmation" values={valeurs} />
          </h1>
          <p id="detail-confirmation">
            <FormattedMessage id="naissance.confirmation.detail" values={valeurs} />
          </p>
          <div className="actions">
            <button type="button" onClick={() => setAConfirmer(false)}>
              <FormattedMessage id="naissance.revenir" />
            </button>
            <button type="button" className="principal" autoFocus onClick={() => void faireNaitre({ prenom: nettoye, sexe, apparence })}>
              <FormattedMessage id="naissance.confirmer" values={valeurs} />
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="naissance">
      <h1>
        <FormattedMessage id="naissance.titre" />
      </h1>
      <ApercuBebe
        apparence={apparence}
        pose={NOUVEAU_NE}
        libelle={intl.formatMessage({ id: 'naissance.apercu' }, { prenom: nettoye || '…', sexe })}
      />
      <form onSubmit={valider}>
        <div className="champ-prenom">
          <label>
            <FormattedMessage id="naissance.prenom" />
            <input
              name="prenom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              maxLength={30}
              required
              autoComplete="off"
            />
          </label>
          <button
            type="button"
            className="de"
            aria-label={intl.formatMessage({ id: 'naissance.de' })}
            title={intl.formatMessage({ id: 'naissance.de' })}
            onClick={() => setPrenom(proposerPrenom(graineAleatoire(), nettoye))}
          >
            <span aria-hidden="true">🎲</span>
          </button>
        </div>
        <fieldset>
          <legend>
            <FormattedMessage id="naissance.sexe" />
          </legend>
          {(['fille', 'garcon'] as const).map((valeur) => (
            <label key={valeur} className="choix">
              <input type="radio" name="sexe" value={valeur} checked={sexe === valeur} onChange={() => setSexe(valeur)} />
              {intl.formatMessage({ id: `naissance.${valeur}` })}
            </label>
          ))}
        </fieldset>
        {NUANCIERS.map(({ famille, choix }) => (
          <fieldset key={famille} className="nuancier">
            <legend>
              <FormattedMessage id={`naissance.${famille}`} />
            </legend>
            {choix.map((id) => {
              const palette = (PALETTES[famille] as Record<string, readonly string[]>)[id] ?? [];
              return (
                <label key={id} className="pastille" title={intl.formatMessage({ id: `${famille}.${id}` })}>
                  <input
                    type="radio"
                    name={famille}
                    value={id}
                    checked={apparence[famille] === id}
                    onChange={() => setApparence({ ...apparence, [famille]: id })}
                    aria-label={intl.formatMessage({ id: `${famille}.${id}` })}
                  />
                  <span
                    aria-hidden="true"
                    style={{ background: `linear-gradient(135deg, ${palette[3]}, ${palette[2]} 50%, ${palette[1]})` }}
                  />
                </label>
              );
            })}
          </fieldset>
        ))}
        <button type="button" onClick={surprendsMoi}>
          <FormattedMessage id="naissance.surprendsMoi" />
        </button>
        <button type="submit" className="principal">
          <FormattedMessage id="naissance.valider" />
        </button>
      </form>
    </main>
  );
}
