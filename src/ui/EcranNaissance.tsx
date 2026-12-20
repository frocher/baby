import { useState, type FormEvent } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { Sexe } from '../engine';
import { useJeu } from '../etat/store';

export function EcranNaissance({ ouvrirReglages }: { ouvrirReglages: () => void }) {
  const intl = useIntl();
  const faireNaitre = useJeu((s) => s.faireNaitre);
  const [prenom, setPrenom] = useState('');
  const [sexe, setSexe] = useState<Sexe>('fille');

  function valider(e: FormEvent) {
    e.preventDefault();
    const nettoye = prenom.trim();
    if (nettoye) void faireNaitre({ prenom: nettoye, sexe });
  }

  return (
    <main className="naissance">
      <header>
        <h1>
          <FormattedMessage id="app.titre" />
        </h1>
        <p className="sous-titre">
          <FormattedMessage id="app.sousTitre" />
        </p>
      </header>
      <form onSubmit={valider}>
        <h2>
          <FormattedMessage id="naissance.titre" />
        </h2>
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
        <fieldset>
          <legend>
            <FormattedMessage id="naissance.sexe" />
          </legend>
          {(['fille', 'garcon'] as const).map((valeur) => (
            <label key={valeur} className="choix">
              <input
                type="radio"
                name="sexe"
                value={valeur}
                checked={sexe === valeur}
                onChange={() => setSexe(valeur)}
              />
              {intl.formatMessage({ id: `naissance.${valeur}` })}
            </label>
          ))}
        </fieldset>
        <button type="submit">
          <FormattedMessage id="naissance.valider" />
        </button>
      </form>
      {/* Lien discret vers l'import ; #35 le déplacera sur l'écran-titre. */}
      <button type="button" className="lien" onClick={ouvrirReglages}>
        <FormattedMessage id="sauvegarde.dejaUneSauvegarde" />
      </button>
    </main>
  );
}
