import { useEffect, useId, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  cleDeLassitude,
  alimentParDefaut,
  choixDuSoin,
  doudouParDefaut,
  dureeDuSoin,
  imprevuEnAttente,
  SOINS_DISPONIBLES,
  soinConseille,
  soinDebloque,
  soinPossible,
  soinSansOption,
  soinsQuiRepondent,
  type EtatPartie,
  type OptionsDeSoin,
  type SoinId,
  type JouetOuLivreId,
} from '../engine';
import { useJeu } from '../etat/store';
import { valeursHeure } from './heure';

/** Le jouet ou le livre proposé d'abord : le moins utilisé ces derniers temps (Lassitude). */
function objetLeMoinsLasse(partie: EtatPartie, soin: SoinId, objets: readonly JouetOuLivreId[]): JouetOuLivreId | undefined {
  const lassitude = (objet: string) => partie.lassitude[cleDeLassitude(soin, objet)] ?? 0;
  return [...objets].sort((a, b) => lassitude(a) - lassitude(b))[0];
}

/**
 * Le choix d'un Soin en deux étapes : la grille des Soins, puis ses options et un bouton
 * de validation qui annonce la durée et l'heure d'arrivée. Un Soin sans option se fait
 * dès la grille. Le même composant sert à la feuille mobile et au panneau d'ordinateur.
 */
export function ChoixDeSoin({ partie, quandFait }: { partie: EtatPartie; quandFait?: () => void }) {
  const intl = useIntl();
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
  const imprevu = imprevuEnAttente(partie);
  const reponses = soinsQuiRepondent(partie);
  const decrire = (soin: SoinId) =>
    [soin === conseil && 'conseil-de-mamie', reponses.includes(soin) && 'imprevu-en-attente'].filter(Boolean).join(' ') || undefined;
  return (
    <>
      {/* L'Imprévu qui attend : le Soin qui y répond est mis en évidence dans la grille. */}
      <p className="imprevu-en-attente" id="imprevu-en-attente" role="status" data-testid="imprevu-en-attente">
        {imprevu && (
          <FormattedMessage
            id="imprevu.aFaire"
            values={{
              imprevu: <FormattedMessage id={`evenement.${imprevu}`} values={{ prenom: partie.bebe.prenom, sexe: partie.bebe.sexe }} />,
              soin: reponses.map((soin) => intl.formatMessage({ id: `soin.${soin}` })).join(' / '),
            }}
          />
        )}
      </p>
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
              className={[soin === conseil && 'soin-conseille', reponses.includes(soin) && 'soin-imprevu'].filter(Boolean).join(' ') || undefined}
              data-conseille={soin === conseil || undefined}
              data-imprevu={reponses.includes(soin) || undefined}
              aria-describedby={decrire(soin)}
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
    ...(choix.objets.length > 0 && { objet: objetLeMoinsLasse(partie, soin, choix.objets) }),
    ...(choix.doudous.length > 1 && { doudou: doudouParDefaut(partie, soin) }),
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
      {choix.objets.length > 0 && (
        <fieldset>
          <legend>
            <FormattedMessage id={soin === 'histoire' ? 'soin.option.livre' : 'soin.option.jouet'} />
          </legend>
          {choix.objets.map((objet) => (
            <label key={objet} className="choix">
              <input
                type="radio"
                name={`${nom}-objet`}
                checked={options.objet === objet}
                onChange={() => setOptions({ ...options, objet })}
              />
              <FormattedMessage id={`objet.${objet}`} />
            </label>
          ))}
          <label className="choix">
            <input
              type="radio"
              name={`${nom}-objet`}
              checked={options.objet === undefined}
              onChange={() => setOptions({ ...options, objet: undefined })}
            />
            <FormattedMessage id="soin.option.sansObjet" />
          </label>
        </fieldset>
      )}
      {choix.doudous.length > 1 && (
        <fieldset>
          <legend>
            <FormattedMessage id="soin.option.doudou" />
          </legend>
          {choix.doudous.map((doudou) => (
            <label key={doudou} className="choix">
              <input
                type="radio"
                name={`${nom}-doudou`}
                checked={options.doudou === doudou}
                onChange={() => setOptions({ ...options, doudou })}
              />
              <FormattedMessage id={`objet.${doudou}`} />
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
