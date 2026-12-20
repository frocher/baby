import { describe, expect, it } from 'vitest';
import { appliquerSoin, clesDesScenes, naitre, ouvrir, saisonDuBebe, sceneSpeciale, type EtatPartie, type Jauges } from './index';

const nouveauNe = (date?: string) => naitre({ prenom: 'Lou', sexe: 'fille' }, 42, date);
const avec = (etat: EtatPartie, changements: { ageSemaines?: number; jauges?: Jauges; minute?: number }): EtatPartie => ({
  ...etat,
  bebe: { ...etat.bebe, ageSemaines: changements.ageSemaines ?? etat.bebe.ageSemaines },
  jauges: changements.jauges ?? etat.jauges,
  journee: { ...etat.journee, minute: changements.minute ?? etat.journee.minute },
});
const BIEN_ETRE_BAS: Jauges = { energie: 5, satiete: 5, proprete: 5, amusement: 5 };
const sceneDu = (etat: EtatPartie, soin: Parameters<typeof appliquerSoin>[1]) => appliquerSoin(etat, soin).cases[0]?.scene;

describe('Scène d\'une Case de Soin', () => {
  it('suit le Soin et le Stade du Bébé', () => {
    expect(sceneDu(nouveauNe(), 'nourrir')).toBe('nourrir.0-6');
    expect(sceneDu(avec(nouveauNe(), { ageSemaines: 30 }), 'calin')).toBe('calin.6-12');
    expect(sceneDu(avec(nouveauNe(), { ageSemaines: 70 }), 'calin')).toBe('calin.12-18');
    expect(sceneDu(avec(nouveauNe(), { ageSemaines: 100 }), 'sieste')).toBe('sieste.18-36');
  });

  it.each(['nourrir', 'changer', 'calin', 'coucher'] as const)(
    'passe à la variante grognon pour %s quand le Bien-être est bas',
    (soin) => {
      expect(sceneDu(avec(nouveauNe(), { jauges: BIEN_ETRE_BAS }), soin)).toBe(`${soin}.0-6.grognon`);
    },
  );

  it('n\'a pas de variante grognon pour les autres Soins', () => {
    expect(sceneDu(avec(nouveauNe(), { jauges: BIEN_ETRE_BAS }), 'sieste')).toBe('sieste.0-6');
  });

  it('reste « content » quand le Bien-être est bon', () => {
    expect(sceneDu(nouveauNe(), 'changer')).toBe('changer.0-6');
  });

  it('réutilise la variante grognon pour le Coucher forcé de 20 h', () => {
    const { cases } = appliquerSoin(avec(nouveauNe(), { minute: 19 * 60 + 45 }), 'changer');

    expect(cases).toHaveLength(2);
    expect(cases[1]?.soin).toBe('coucher');
    expect(cases[1]?.scene).toBe('coucher.0-6.grognon');
  });

  it('montre la Balade de la saison du Bébé', () => {
    expect(sceneDu(nouveauNe('2026-07-10'), 'balade')).toBe('balade.ete.0-6');
    expect(sceneDu(nouveauNe('2026-01-03'), 'balade')).toBe('balade.hiver.0-6');
  });
});

describe('Saison du Bébé', () => {
  it('commence à la saison de la Naissance', () => {
    expect(saisonDuBebe(nouveauNe('2026-04-20'))).toBe('printemps');
    expect(saisonDuBebe(nouveauNe('2026-10-01'))).toBe('automne');
    expect(saisonDuBebe(nouveauNe('2026-12-25'))).toBe('hiver');
  });

  it('change toutes les 6 Journées (12 semaines d\'âge)', () => {
    const ne = nouveauNe('2026-07-10');

    expect(saisonDuBebe(avec(ne, { ageSemaines: 10 }))).toBe('ete');
    expect(saisonDuBebe(avec(ne, { ageSemaines: 12 }))).toBe('automne');
    expect(saisonDuBebe(avec(ne, { ageSemaines: 24 }))).toBe('hiver');
    expect(saisonDuBebe(avec(ne, { ageSemaines: 48 }))).toBe('ete');
  });

  it('part du printemps sans date de Naissance connue', () => {
    expect(saisonDuBebe(nouveauNe())).toBe('printemps');
  });
});

describe('Scènes des Cases spéciales', () => {
  it('nomme une scène par Case spéciale', () => {
    expect(sceneSpeciale({ type: 'naissance' })).toBe('naissance');
    expect(sceneSpeciale({ type: 'trousseau' })).toBe('trousseau');
    expect(sceneSpeciale({ type: 'rentree' })).toBe('rentree');
    expect(sceneSpeciale({ type: 'premiereFois', id: 'premiersPas' })).toBe('premiereFois.premiersPas');
    expect(sceneSpeciale({ type: 'colisDeMamie', id: 'couches' })).toBe('colisDeMamie.couches');
    expect(sceneSpeciale({ type: 'anniversaire', ans: 2 })).toBe('anniversaire.2');
  });

  it('illustre la grande Case d\'une Première fois', () => {
    const etat = nouveauNe();
    const epanoui: EtatPartie = {
      ...etat,
      bebe: { ...etat.bebe, ageSemaines: 6 },
      epanouissement: { alimentation: 5000, hygiene: 5000, curiosite: 5000, langage: 5000, motricite: 5000 },
    };

    expect(appliquerSoin(epanoui, 'calin').cases[1]?.scene).toBe('premiereFois.premierSourire');
  });

  it('illustre le Colis de Mamie selon le Stade du Bébé', () => {
    const le = (jour: number) => ({ annee: 2026, mois: 12, jour, heure: 9, minute: 0 });
    const couche = appliquerSoin(ouvrir(nouveauNe(), le(20)), 'coucher').etat;
    const sansRien: EtatPartie = {
      ...couche,
      sous: 0,
      bebe: { ...couche.bebe, ageSemaines: 30 },
      stock: Object.fromEntries(Object.keys(couche.stock).map((c) => [c, 0])) as EtatPartie['stock'],
    };

    const colis = ouvrir(sansRien, le(21)).journee.journal[0];

    expect(colis?.evenement).toBe('colisDeMamie');
    expect(colis?.scene).toBe('colisDeMamie.6-12');
  });

  it('illustre le Trousseau qui ouvre la première Journée', () => {
    expect(nouveauNe().journee.ouverture?.scene).toBe('trousseau');
  });
});

describe('Toutes les scènes que le moteur peut choisir', () => {
  const cles = clesDesScenes();

  it('comptent environ 150 scènes, chacune une seule fois', () => {
    expect(new Set(cles).size).toBe(cles.length);
    expect(cles.length).toBeGreaterThanOrEqual(140);
    expect(cles.length).toBeLessThanOrEqual(160);
  });

  it('suivent les Soins, la saison, les variantes grognon, les Événements et les Cases spéciales', () => {
    expect(cles).toEqual(
      expect.arrayContaining([
        'calin.0-6',
        'coucher.18-36.grognon',
        'balade.hiver.12-18',
        'pot.6-12',
        'evenement.rotRate.0-6',
        'evenement.reveilNocturne.18-36',
        'evenement.goutteTout.6-12',
        'evenement.piqueNique.18-36',
        'colisDeMamie.12-18',
        'premiereFois.premiersPas',
        'anniversaire.2',
        'naissance',
        'trousseau',
      ]),
    );
  });

  it('ne retiennent pas un Événement hors de ses Stades ni le Pot avant 6 mois', () => {
    expect(cles).not.toContain('pot.0-6');
    expect(cles).not.toContain('evenement.rotRate.6-12');
    expect(cles).not.toContain('evenement.petitAccident.0-6');
    expect(cles).not.toContain('evenement.bullesDeSavon.0-6');
    expect(cles).not.toContain('balade.0-6');
  });
});
