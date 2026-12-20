import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';
import {
  CHAUSSURES_DE_MARCHE,
  CHEVEUX_DE_CADEAU,
  clesDeTexteDAccueil,
  clesDeTexteDeLaRentree,
  COLORIS_DE_TENUE_DE_CADEAU,
  IDS_DES_CADEAUX,
  MENTIONS,
  TRESORS,
  clesDeTexteDeMamie,
  clesDeTexteDeNaissance,
  clesDeTexteDesCases,
  clesDesScenes,
  COLORIS_DE_TENUE,
  CONSOMMABLES,
  DOMAINES,
  DOUDOUS,
  EQUIPEMENTS,
  IDS_DES_IMPREVUS,
  IDS_DES_PETITS_BONHEURS,
  JOUETS_ET_LIVRES,
  METEOS,
  SAISONS,
  SOINS_DISPONIBLES,
  SPECIALES_DU_JOURNAL,
} from '../engine';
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

  it('nomme chaque consommable, emplacement et équipement de la Boutique', () => {
    const cles = [
      ...CONSOMMABLES.flatMap((c) => [`consommable.${c}`, `lot.${c}`, `rappel.${c}`]),
      ...Object.entries(EQUIPEMENTS).flatMap(([objet, { emplacement, qualite }]) => [
        `objet.${objet}`,
        `emplacement.${emplacement}`,
        `qualite.${qualite}`,
      ]),
    ];

    expect(cles.filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('nomme chaque jouet, livre, doudou, tenue, Coloris et Météo (#30)', () => {
    const cles = [
      ...[...Object.keys(JOUETS_ET_LIVRES), ...DOUDOUS, CHAUSSURES_DE_MARCHE].map((objet) => `objet.${objet}`),
      ...SAISONS.map((saison) => `tenue.${saison}`),
      ...COLORIS_DE_TENUE.map((coloris) => `coloris.${coloris}`),
      ...METEOS.map((meteo) => `meteo.${meteo}`),
      ...DOMAINES.map((domaine) => `domaine.${domaine}`),
    ];

    expect(cles.filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('nomme chaque Imprévu et le réveil nocturne, et annonce celui qui attend (#31)', () => {
    const cles = [...[...IDS_DES_IMPREVUS, 'reveilNocturne'].map((id) => `evenement.${id}`), 'imprevu.aFaire'];

    expect(cles.filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('nomme chaque Petit bonheur, de base ou exclusif (#32)', () => {
    const cles = IDS_DES_PETITS_BONHEURS.map((id) => `evenement.${id}`);

    expect(cles.filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('traduit la Rentrée, le Bulletin, les Cadeaux et la Famille (#34)', () => {
    const cles = [
      ...clesDeTexteDeLaRentree(),
      ...clesDeTexteDAccueil(),
      ...SPECIALES_DU_JOURNAL.map((id) => `speciale.${id}`),
      'scene.rentree',
      'scene.accueil',
      ...MENTIONS.map((mention) => `mention.${mention}`),
      ...IDS_DES_CADEAUX.map((id) => `cadeau.${id}`),
      ...CHEVEUX_DE_CADEAU.map((id) => `cheveux.${id}`),
      ...COLORIS_DE_TENUE_DE_CADEAU.map((id) => `coloris.${id}`),
      ...TRESORS.map((id) => `objet.${id}`),
    ];

    expect(cles.filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('décrit chaque scène pour les lecteurs d\'écran (#41)', () => {
    expect(clesDesScenes().map((cle) => `scene.${cle}`).filter((cle) => !(cle in messages))).toEqual([]);
  });

  it('ne garde aucun texte de Case que le moteur ne sait plus émettre (#41)', () => {
    const emises = new Set([...clesDeTexteDesCases(), ...clesDeTexteDeMamie(), ...clesDeTexteDeNaissance()]);
    const recitatifs = /^case\.(recitatif|recitatifAvecObjet|anniversaire\.\d+\.recitatif)$/;
    const orphelines = Object.keys(messages).filter(
      (cle) => (cle.startsWith('case.') || cle.startsWith('mamie.trousseau.')) && !recitatifs.test(cle) && !emises.has(cle),
    );

    expect(orphelines.filter((cle) => cle !== 'mamie.trousseau.recitatif')).toEqual([]);
  });

  /**
   * Convention des variantes (#41) : toute famille `….<bulle|voixOff|boude>.<n>` du catalogue est
   * numérotée de 1 à n sans trou, avec au moins 3 variantes (Événements, Cases spéciales), et au moins 6
   * pour un Soin. Elle englobe d\'office les textes des tickets suivants (Rentrée, Bulletin…).
   */
  it('numérote chaque famille de variantes sans trou, au moins 3 par Événement et 6 par Soin (#41)', () => {
    const familles = new Map<string, number[]>();
    for (const cle of Object.keys(messages)) {
      const variante = /^(.+\.(?:bulle|voixOff|boude))\.(\d+)$/.exec(cle);
      if (!variante) continue;
      familles.set(variante[1]!, [...(familles.get(variante[1]!) ?? []), Number(variante[2])]);
    }
    const ecarts = [...familles].flatMap(([famille, numeros]) => {
      const sujet = famille.split('.')[1] as (typeof SOINS_DISPONIBLES)[number];
      const minimum = famille.startsWith('case.') && SOINS_DISPONIBLES.includes(sujet) ? 6 : 3;
      const suite = [...numeros].sort((a, b) => a - b).every((n, i) => n === i + 1);
      return suite && numeros.length >= minimum ? [] : [`${famille} : ${numeros.length} variante(s)`];
    });

    expect(familles.size).toBeGreaterThan(100);
    expect(ecarts).toEqual([]);
  });

  it.each(['fille', 'garcon'])(
    'formate chaque texte de Case, de Mamie et de scène avec le seul prénom et le sexe du Bébé (%s)',
    (sexe) => {
      const raconte = /^(case|mamie|scene|evenement|naissance\.(cri|case\.voixOff))\./;
      for (const [cle, message] of Object.entries(messages)) {
        if (!raconte.test(cle) || /recitatif/.test(cle)) continue;
        expect(() => new IntlMessageFormat(message, 'fr').format({ prenom: 'Lou', sexe }), cle).not.toThrow();
      }
    },
  );

  it('tutoie le Parent, le laisse anonyme et ne reprend rien de BabyDow (#41)', () => {
    const vouvoiement = /\b(vous|votre|vos|maman|papa)\b/i;
    const babyDow = /baby\s*dow|owlient|perle|bois des f[ée]es/i;

    expect(Object.entries(messages).filter(([, texte]) => vouvoiement.test(texte) || babyDow.test(texte))).toEqual([]);
  });

  it('nomme chaque Soin', () => {
    expect(SOINS_DISPONIBLES.filter((soin) => !(`soin.${soin}` in messages))).toEqual([]);
  });

  it.each(['fille', 'garcon'])('formate chaque message pour un Bébé %s', (sexe) => {
    const valeurs = { prenom: 'Lou', sexe, age: '2 semaines', heure: '8 h', heures: 8, minutes: '05', mois: 0, semaines: 0, pourcentage: 50, soin: 'Câlin', duree: 10, min: 15, max: 60, total: 12, date: '20 décembre 2026', actuel: 'Max', titre: 'Premier sourire', sous: 50, taille: 50, tailleActuelle: 61, doudou: 'Lapinou', prix: 50, journees: 2, liste: 'de couches', qualite: 'bon', objet: 'Hochet', stade: '0-6', domaine: 'motricité', meteo: 'Grand soleil', coloris: 'sauge', tenue: 'Tenue d\'été', imprevu: 'Couche sale', aine: 'Lou', favorise: 'curiosité', freine: 'hygiène', reste: 2, mention: 'Plein de curiosité' };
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
    const trousseau = new IntlMessageFormat(messages['mamie.trousseau.voixOff.1'] ?? '', 'fr');

    expect(confirmation.format({ prenom: 'Lou', sexe: 'fille' })).toBe("C'est bien Lou ?");
    expect(trousseau.format({ prenom: 'Lou', sexe: 'fille' })).not.toBe(trousseau.format({ prenom: 'Lou', sexe: 'garcon' }));
  });

  it.each([
    [{ mois: 0, semaines: 0, sexe: 'fille' }, 'nouveau-née'],
    [{ mois: 0, semaines: 2, sexe: 'garcon' }, '2 semaines'],
    [{ mois: 1, semaines: 1, sexe: 'fille' }, '1 mois et 1 semaine'],
    [{ mois: 4, semaines: 2, sexe: 'fille' }, '4 mois et 2 semaines'],
    [{ mois: 6, semaines: 0, sexe: 'garcon' }, '6 mois'],
  ])('dit l\'âge du Bébé (%o)', (age, attendu) => {
    expect(new IntlMessageFormat(messages['bebe.age'] ?? '', 'fr').format(age)).toBe(attendu);
  });
});
