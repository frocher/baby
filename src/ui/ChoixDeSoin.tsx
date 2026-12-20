import { useEffect, useId, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  alimentParDefaut,
  choixDuSoin,
  dureeDuSoin,
  SOINS_DISPONIBLES,
  soinConseille,
  soinDebloque,
  soinPossible,
  soinSansOption,
  type EtatPartie,
  type OptionsDeSoin,
  type SoinId,
} from '../engine';
import { useJeu } from '../etat/store';
import { valeursHeure } from './heure';

/**
 * Le choix d'un Soin en deux étapes : la grille des Soins, puis ses options et un bouton
 * de validation qui annonce la durée et l'heure d'arrivée. Un Soin sans option se fait
 * dès la grille. Le même composant sert à la feuille mobile et au panneau d'ordinateur.
 */
export function ChoixDeSoin({ partie, quandFait }: { partie: EtatPartie; quandFait?: () => void }) {
  const soigner = useJeu((s) => s.soigner);
  const [soinChoisi, setSoinChoisi] = useState<SoinId>();
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  // Au retour sur la grille, le focus revient au bouton du Soin qu'on vient de quitter.
  const [aRefocaliser, setARefocaliser] = useState<SoinId>();
  const boutons = useRef(new Map<SoinId, HTMLButtonElement>());
  useEffect(() => {
    if (soinChoisi || !aRefocaliser) return;
    boutons.current.get(aRefocaliser)?.focus();
    setARefocaliser(undefined);
  }, [soinChoisi, aRefocaliser]);

  function faire(soin: SoinId, options: OptionsDeSoin = {}) {
    if (soinChoisi) setARefocaliser(soin);
    setSoinChoisi(undefined);
    quandFait?.();
    void soigner(soin, options);
  }

  if (soinChoisi) {
    return (
      <OptionsDuSoin
        key={soinChoisi}
        partie={partie}
        soin={soinChoisi}
        valider={(options) => faire(soinChoisi, options)}
        retour={() => {
          setARefocaliser(soinChoisi);
          setSoinChoisi(undefined);
        }}
      />
    );
  }
  const conseil = guidageMamie ? soinConseille(partie) : undefined;
  return (
    <>
      {/* Le guidage de Mamie, en voix off, pour les premiers Soins. */}
      <p className="mamie-conseil" id="conseil-de-mamie" role="status" data-testid="conseil-de-mamie">
        {conseil && (
          <FormattedMessage id={`mamie.conseil.${conseil}`} values={{ prenom: partie.bebe.prenom, sexe: partie.bebe.sexe }} />
        )}
      </p>
      <ul className="grille-soins">
        {SOINS_DISPONIBLES.map((soin) => (
          <li key={soin}>
            <button
              ref={(bouton) => {
                if (bouton) boutons.current.set(soin, bouton);
                else boutons.current.delete(soin);
              }}
              type="button"
              className={soin === conseil ? 'soin-conseille' : undefined}
              data-conseille={soin === conseil || undefined}
              aria-describedby={soin === conseil ? 'conseil-de-mamie' : undefined}
              disabled={!soinPossible(partie, soin)}
              onClick={() => (soinSansOption(partie, soin) ? faire(soin) : setSoinChoisi(soin))}
            >
              <span className="nom-soin">
                <FormattedMessage id={`soin.${soin}`} />
              </span>
              <span className="duree-soin">
                <DureeDansLaGrille partie={partie} soin={soin} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function DureeDansLaGrille({ partie, soin }: { partie: EtatPartie; soin: SoinId }) {
  if (!soinDebloque(partie, soin)) return <FormattedMessage id="soin.verrouille" />;
  const { durees } = choixDuSoin(partie, soin);
  const premiere = durees[0];
  const derniere = durees.at(-1);
  if (premiere !== undefined && derniere !== undefined && premiere !== derniere) {
    return <FormattedMessage id="soin.durees" values={{ min: premiere, max: derniere }} />;
  }
  return <FormattedMessage id="soin.duree" values={{ duree: dureeDuSoin(partie, soin) }} />;
}

function OptionsDuSoin({
  partie,
  soin,
  valider,
  retour,
}: {
  partie: EtatPartie;
  soin: SoinId;
  valider: (options: OptionsDeSoin) => void;
  retour: () => void;
}) {
  const intl = useIntl();
  const nom = useId();
  const choix = choixDuSoin(partie, soin);
  const [options, setOptions] = useState<OptionsDeSoin>(() => ({
    ...(choix.durees[0] !== undefined && { duree: choix.durees[0] }),
    ...(choix.aliments.length > 0 && { aliment: alimentParDefaut(partie) }),
  }));
  const duree = dureeDuSoin(partie, soin, options);
  const nomDuSoin = intl.formatMessage({ id: `soin.${soin}` });
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => titre.current?.focus(), []);

  return (
    <form
      className="options-soin"
      onSubmit={(e) => {
        e.preventDefault();
        valider(options);
      }}
    >
      {/* Le focus suit le Parent dans la seconde étape. */}
      <h3 tabIndex={-1} ref={titre}>
        {nomDuSoin}
      </h3>
      {choix.durees.length > 0 && (
        <fieldset>
          <legend>
            <FormattedMessage id="soin.option.duree" />
          </legend>
          {choix.durees.map((d) => (
            <label key={d} className="choix">
              <input
                type="radio"
                name={`${nom}-duree`}
                checked={options.duree === d}
                disabled={!soinPossible(partie, soin, { ...options, duree: d })}
                onChange={() => setOptions({ ...options, duree: d })}
              />
              <FormattedMessage id="soin.duree" values={{ duree: d }} />
            </label>
          ))}
        </fieldset>
      )}
      {choix.histoireLongue && (
        <label className="choix">
          <input
            type="checkbox"
            checked={options.histoireLongue === true}
            disabled={!soinPossible(partie, soin, { ...options, histoireLongue: true })}
            onChange={(e) => setOptions({ ...options, histoireLongue: e.target.checked })}
          />
          <FormattedMessage id="soin.option.histoireLongue" />
        </label>
      )}
      {choix.aliments.length > 0 && (
        <fieldset>
          <legend>
            <FormattedMessage id="soin.option.aliment" />
          </legend>
          {choix.aliments.map((aliment) => (
            <label key={aliment} className="choix">
              <input
                type="radio"
                name={`${nom}-aliment`}
                checked={options.aliment === aliment}
                disabled={!soinPossible(partie, soin, { ...options, aliment })}
                onChange={() => setOptions({ ...options, aliment })}
              />
              <FormattedMessage id={`aliment.${aliment}`} />
            </label>
          ))}
        </fieldset>
      )}
      <button type="submit" className="valider-soin" disabled={!soinPossible(partie, soin, options)}>
        <FormattedMessage
          id="soin.valider"
          values={{
            soin: nomDuSoin,
            duree,
            heure: intl.formatMessage({ id: 'heure' }, valeursHeure(partie.journee.minute + duree)),
          }}
        />
      </button>
      <button type="button" onClick={retour}>
        <FormattedMessage id="soin.retour" />
      </button>
    </form>
  );
}
