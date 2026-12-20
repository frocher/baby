import type { IntlShape } from 'react-intl';
import { PRIME_DE_PREMIERE_FOIS, type Bebe, type Case } from '../../engine';
import { valeursHeure } from '../heure';
import { valeursDuBebe } from '../valeurs';

/** La clé du nom de ce que raconte la Case : le Soin, l'Événement ou la Case spéciale. */
function nomDuSujet(vignette: Case): string {
  if (vignette.soin) return `soin.${vignette.soin}`;
  if (vignette.evenement) return `evenement.${vignette.evenement}`;
  return `speciale.${vignette.speciale ?? ''}`;
}

/** Le cartouche d'une Case en texte : « 8 h 10 — Nourrir », ou le titre d'une Première fois. */
export function recitatifDeLaCase(intl: IntlShape, vignette: Case, bebe: Bebe): string {
  const valeurs = valeursDuBebe(bebe);
  if (vignette.premiereFois) {
    const titre = intl.formatMessage({ id: `premiereFois.${vignette.premiereFois}` }, valeurs);
    return `${intl.formatMessage({ id: 'premiereFois.annonce' }, { titre })} ${intl.formatMessage(
      { id: 'premiereFois.prime' },
      { sous: PRIME_DE_PREMIERE_FOIS },
    )}`;
  }
  return intl.formatMessage(
    { id: vignette.objet ? 'case.recitatifAvecObjet' : 'case.recitatif' },
    {
      heure: intl.formatMessage({ id: 'heure' }, valeursHeure(vignette.minute)),
      soin: intl.formatMessage({ id: nomDuSujet(vignette) }, valeurs),
      // Le jouet, le livre ou le doudou du Soin (#30).
      ...(vignette.objet && { objet: intl.formatMessage({ id: `objet.${vignette.objet}` }) }),
    },
  );
}

/**
 * Toute une Case en une phrase, dans l'ordre de lecture : ce que le lecteur d'écran annonce
 * quand elle se pose sur la Planche (la description de la scène reste dans la Case elle-même).
 */
export function texteDeLaCase(intl: IntlShape, vignette: Case, bebe: Bebe): string {
  const valeurs = valeursDuBebe(bebe);
  const morceaux = [
    `${recitatifDeLaCase(intl, vignette, bebe)}.`,
    vignette.expression !== 'content' && intl.formatMessage({ id: `expression.${vignette.expression}` }, valeurs),
    `« ${intl.formatMessage({ id: vignette.bulle }, valeurs)} »`,
    intl.formatMessage({ id: vignette.voixOff }, valeurs),
  ];
  return morceaux.filter(Boolean).join(' ');
}
