import { useEffect, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  achatPossible,
  CHAUSSURES_DE_MARCHE,
  COLORIS_DE_TENUE,
  colorisDeTenueDisponibles,
  CONSOMMABLES,
  DOUDOUS,
  estRange,
  JOUETS_ET_LIVRES,
  saisonEtStadeDeLaTenue,
  stadeDuBebe,
  TENUES,
  tropPetite,
  consommablesARacheter,
  enVente,
  EQUIPEMENTS,
  journeesRestantes,
  possede,
  prix,
  qualiteDeLEmplacement,
  refaireLePlein,
  type Article,
  type ColorisDeTenue,
  type Consommable,
  type Emplacement,
  type EquipementId,
  type EtatPartie,
  type JouetOuLivreId,
  type Stade,
  type TenueId,
} from '../engine';
import { useJeu } from '../etat/store';
import { EnTete } from './EcranJournee';

const EMPLACEMENTS: readonly Emplacement[] = ['couchage', 'tableALanger', 'baignoire', 'repas', 'poussette', 'pot'];

/** La Boutique, ouverte à tout moment : acheter ne consomme pas de temps. */
export function EcranBoutique({ partie, navigation }: { partie: EtatPartie; navigation: ReactNode }) {
  return (
    <div className="journee ecran-boutique">
      <EnTete partie={partie} />
      {navigation}
      <Boutique partie={partie} />
    </div>
  );
}

function Boutique({ partie }: { partie: EtatPartie }) {
  const refaire = useJeu((s) => s.refaireLePlein);
  const visiter = useJeu((s) => s.visiter);
  const guidageMamie = useJeu((s) => s.preferences.reglages.guidageMamie);
  const [replique, setReplique] = useState<string>();
  const consommables = CONSOMMABLES.filter((c) => enVente(partie, c));
  // Le bouton n'est actif que s'il achèterait vraiment quelque chose.
  const pleinPossible = refaireLePlein(partie) !== partie;
  const valeurs = { prenom: partie.bebe.prenom, sexe: partie.bebe.sexe };

  // Mamie a une réplique pour la toute première visite de la Boutique.
  useEffect(() => {
    void visiter('boutique').then((cle) => {
      if (cle) setReplique(cle);
    });
  }, [visiter]);

  return (
    <main className="planche boutique" id="boutique">
      <h2 data-titre-ecran>
        <FormattedMessage id="ecran.boutique" />
      </h2>
      {replique && guidageMamie && (
        <p className="mamie-replique" role="status">
          <FormattedMessage id={replique} values={valeurs} />
        </p>
      )}
      <RappelDeMamie partie={partie} />

      <section aria-labelledby="boutique-consommables">
        <div className="rayon-en-tete">
          <h3 id="boutique-consommables">
            <FormattedMessage id="boutique.consommables" />
          </h3>
          <button type="button" className="refaire-le-plein" disabled={!pleinPossible} onClick={() => void refaire()}>
            <FormattedMessage id="boutique.refaireLePlein" />
          </button>
        </div>
        <ul className="rayon">
          {consommables.map((c) => (
            <li key={c} className="article">
              <h4>
                <FormattedMessage id={`consommable.${c}`} />
              </h4>
              <p className="lot">
                <FormattedMessage id={`lot.${c}`} />
              </p>
              <p className="restantes">
                <FormattedMessage id="boutique.journeesRestantes" values={{ journees: journeesRestantes(partie, c) ?? 0 }} />
              </p>
              <BoutonAcheter partie={partie} article={c} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="boutique-equipement">
        <h3 id="boutique-equipement">
          <FormattedMessage id="boutique.equipement" />
        </h3>
        {EMPLACEMENTS.map((emplacement) => (
          <Emplacement key={emplacement} partie={partie} emplacement={emplacement} />
        ))}
      </section>

      <RayonDeJouetsOuLivres partie={partie} famille="jouet" />
      <RayonDeJouetsOuLivres partie={partie} famille="livre" />
      <Rayon titre="doudous" objets={DOUDOUS.filter((d) => enVente(partie, d) || possede(partie, d))} partie={partie} />
      <RayonDeTenues partie={partie} />
      <Rayon
        titre="chaussures"
        objets={[CHAUSSURES_DE_MARCHE as Article].filter((c) => enVente(partie, c) || possede(partie, c))}
        partie={partie}
      />
    </main>
  );
}

function Emplacement({ partie, emplacement }: { partie: EtatPartie; emplacement: Emplacement }) {
  const objets = (Object.keys(EQUIPEMENTS) as EquipementId[]).filter(
    (objet) => EQUIPEMENTS[objet].emplacement === emplacement && (enVente(partie, objet) || possede(partie, objet)),
  );
  if (objets.length === 0) return null;
  const utilisee = qualiteDeLEmplacement(partie, emplacement);
  const titre = `boutique-emplacement-${emplacement}`;
  return (
    <section className="emplacement" aria-labelledby={titre}>
      <h4 id={titre}>
        <FormattedMessage id={`emplacement.${emplacement}`} />
      </h4>
      <p className="qualite-utilisee">
        {utilisee ? (
          <FormattedMessage id="boutique.utilise" values={{ qualite: <FormattedMessage id={`qualite.${utilisee}`} /> }} />
        ) : (
          <FormattedMessage id="boutique.aucunEquipement" />
        )}
      </p>
      <ul className="rayon">
        {objets.map((objet) => (
          <li key={objet} className="article">
            <h5>
              <FormattedMessage id={`objet.${objet}`} />
            </h5>
            <p className={`qualite qualite-${EQUIPEMENTS[objet].qualite}`}>
              <FormattedMessage id={`qualite.${EQUIPEMENTS[objet].qualite}`} />
            </p>
            <AcheterOuRanger partie={partie} article={objet} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function BoutonAcheter({ partie, article, coloris }: { partie: EtatPartie; article: Article; coloris?: ColorisDeTenue }) {
  const acheter = useJeu((s) => s.acheter);
  return (
    <button
      type="button"
      disabled={!achatPossible(partie, article)}
      onClick={() => void acheter(article, coloris && { coloris })}
    >
      <FormattedMessage id="boutique.acheter" values={{ prix: prix(partie, article) }} />
    </button>
  );
}

/** Un objet durable : « Acheter » s'il n'est pas possédé, sinon « Possédé » et « Ranger » ou « Ressortir ». */
function AcheterOuRanger({ partie, article, coloris }: { partie: EtatPartie; article: Article; coloris?: ColorisDeTenue }) {
  const ranger = useJeu((s) => s.ranger);
  const sortir = useJeu((s) => s.sortir);
  if (!possede(partie, article)) return <BoutonAcheter partie={partie} article={article} coloris={coloris} />;
  const range = estRange(partie, article);
  return (
    <>
      <p className="possede">
        <FormattedMessage id={range ? 'boutique.range' : 'boutique.possede'} />
      </p>
      <button type="button" className="ranger" onClick={() => void (range ? sortir(article) : ranger(article))}>
        <FormattedMessage id={range ? 'boutique.sortir' : 'boutique.ranger'} />
      </button>
    </>
  );
}

const STADES: readonly Stade[] = ['0-6', '6-12', '12-18', '18-36'];

/** Les jouets ou les livres en vente (arrivés avec leur Stade ou leur Première fois) et ceux possédés. */
function RayonDeJouetsOuLivres({ partie, famille }: { partie: EtatPartie; famille: 'jouet' | 'livre' }) {
  const stade = STADES.indexOf(stadeDuBebe(partie.bebe.ageSemaines));
  const objets = (Object.keys(JOUETS_ET_LIVRES) as JouetOuLivreId[]).filter(
    (objet) => JOUETS_ET_LIVRES[objet].famille === famille && (enVente(partie, objet) || possede(partie, objet)),
  );
  return (
    <Rayon titre={famille === 'jouet' ? 'jouets' : 'livres'} objets={objets} partie={partie}>
      {(objet: JouetOuLivreId) => {
        const { qualite, domaine, stade: stadeDeLObjet } = JOUETS_ET_LIVRES[objet];
        return (
          <>
            <p className={`qualite qualite-${qualite}`}>
              <FormattedMessage id={`qualite.${qualite}`} />
            </p>
            <p className="domaine">
              <FormattedMessage id="boutique.domaine" values={{ domaine: <FormattedMessage id={`domaine.${domaine}`} /> }} />
            </p>
            {STADES.indexOf(stadeDeLObjet) < stade && (
              <p className="stade-passe">
                <FormattedMessage id="boutique.stadePasse" />
              </p>
            )}
          </>
        );
      }}
    </Rayon>
  );
}

/** Un rayon d'objets durables uniques ; `details` ajoute ce qui est propre à la famille. */
function Rayon<T extends Article>({
  titre,
  objets,
  partie,
  children,
}: {
  titre: string;
  objets: readonly T[];
  partie: EtatPartie;
  children?: (objet: T) => ReactNode;
}) {
  if (objets.length === 0) return null;
  const id = `boutique-${titre}`;
  return (
    <section aria-labelledby={id}>
      <h3 id={id}>
        <FormattedMessage id={`boutique.${titre}`} />
      </h3>
      <ul className="rayon">
        {objets.map((objet) => (
          <li key={objet} className="article">
            <h4>
              <FormattedMessage id={`objet.${objet}`} />
            </h4>
            {children?.(objet)}
            <AcheterOuRanger partie={partie} article={objet} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Les tenues à la taille du Bébé, et celles qu'il possède ; le Coloris se choisit à l'achat et se change à tout moment. */
function RayonDeTenues({ partie }: { partie: EtatPartie }) {
  const tenues = TENUES.filter((t) => enVente(partie, t) || possede(partie, t));
  if (tenues.length === 0) return null;
  return (
    <section aria-labelledby="boutique-tenues">
      <h3 id="boutique-tenues">
        <FormattedMessage id="boutique.tenues" />
      </h3>
      <ul className="rayon">
        {tenues.map((tenue) => (
          <ArticleTenue key={tenue} partie={partie} tenue={tenue} />
        ))}
      </ul>
    </section>
  );
}

function ArticleTenue({ partie, tenue }: { partie: EtatPartie; tenue: TenueId }) {
  const intl = useIntl();
  const changerDeColoris = useJeu((s) => s.changerDeColoris);
  const possedee = possede(partie, tenue);
  const [colorisAchat, setColorisAchat] = useState<ColorisDeTenue>(COLORIS_DE_TENUE[0]);
  const coloris = possedee ? ((partie.coloris[tenue] as ColorisDeTenue | undefined) ?? COLORIS_DE_TENUE[0]) : colorisAchat;
  const { saison, stade } = saisonEtStadeDeLaTenue(tenue);
  const nom = intl.formatMessage({ id: 'tenue.nom' }, { tenue: intl.formatMessage({ id: `tenue.${saison}` }), stade });
  return (
    <li className="article">
      <h4>{nom}</h4>
      {possedee && tropPetite(partie, tenue) && (
        <p className="trop-petite">
          <FormattedMessage id="boutique.tropPetite" />
        </p>
      )}
      <label className="coloris">
        <FormattedMessage id="boutique.coloris" />{' '}
        <select
          value={coloris}
          onChange={(e) => {
            const choisi = e.target.value as ColorisDeTenue;
            if (possedee) void changerDeColoris(tenue, choisi);
            else setColorisAchat(choisi);
          }}
        >
          {colorisDeTenueDisponibles(partie).map((c) => (
            <option key={c} value={c}>
              {intl.formatMessage({ id: `coloris.${c}` })}
            </option>
          ))}
        </select>
      </label>
      <AcheterOuRanger partie={partie} article={tenue} coloris={colorisAchat} />
    </li>
  );
}

/** Mamie rappelle, dans une bulle, les consommables dont il reste moins de 2 Journées. */
export function RappelDeMamie({ partie }: { partie: EtatPartie }) {
  const intl = useIntl();
  const aRacheter = consommablesARacheter(partie);
  if (aRacheter.length === 0) return null;
  const liste = intl.formatList(
    aRacheter.map((c: Consommable) => intl.formatMessage({ id: `rappel.${c}` })),
    { type: 'conjunction' },
  );
  return (
    <p className="bulle-mamie" role="note">
      <FormattedMessage id="boutique.rappelDeMamie" values={{ liste }} />
    </p>
  );
}
