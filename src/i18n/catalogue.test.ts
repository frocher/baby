import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';
import { clesDeTexteDeMamie, clesDeTexteDeNaissance, clesDeTexteDesCases, SOINS_DISPONIBLES } from '../engine';
import fr from './fr.json';

const messages: Record<string, string> = fr;

describe('Catalogue fr', () => {
  it('traduit chaque clé de texte que le moteur peut émettre', () => {
    const manquantes = clesDeTexteDesCases().filter((cle) => !(cle in messages));

    expect(manquantes).toEqual([]);
  });

  it('traduit les textes de la Case de naissance et de Mamie', () => {
    const cles = [...clesDeTexteDeNaissance(), ...clesDeTexteDeMamie()];

    expect(cles.filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('nomme chaque Soin', () => {
    expect(SOINS_DISPONIBLES.filter((soin) => !(`soin.${soin}` in messages))).toEqual([]);
  });

  it.each(['fille', 'garcon'])('formate chaque message pour un Bébé %s', (sexe) => {
    const valeurs = { prenom: 'Lou', sexe, age: '2 semaines', heure: '8 h', heures: 8, minutes: '05', semaines: 0, pourcentage: 50, soin: 'Câlin', duree: 10, date: '20 décembre 2026' };
    for (const [cle, message] of Object.entries(messages)) {
      const texte = new IntlMessageFormat(message, 'fr').format(valeurs);
      expect(texte, cle).not.toMatch(/[{}]/);
    }
  });

  it('accorde les textes au sexe du Bébé', () => {
    const message = new IntlMessageFormat(messages['bebe.ne'] ?? '', 'fr');

    expect(message.format({ prenom: 'Lou', sexe: 'fille' })).toBe('Lou est née !');
    expect(message.format({ prenom: 'Noé', sexe: 'garcon' })).toBe('Noé est né !');
  });

  it('accorde la confirmation de Naissance et les répliques de Mamie', () => {
    const confirmation = new IntlMessageFormat(messages['naissance.confirmation'] ?? '', 'fr');
    const trousseau = new IntlMessageFormat(messages['mamie.trousseau.voixOff'] ?? '', 'fr');

    expect(confirmation.format({ prenom: 'Lou', sexe: 'fille' })).toBe("C'est bien Lou ?");
    expect(trousseau.format({ prenom: 'Lou', sexe: 'fille' })).not.toBe(trousseau.format({ prenom: 'Lou', sexe: 'garcon' }));
  });
});
