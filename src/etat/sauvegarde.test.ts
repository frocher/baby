import 'fake-indexeddb/auto';
import { clear, get, set } from 'idb-keyval';
import { beforeEach, describe, expect, it } from 'vitest';
import { appliquerSoin, naitre } from '../engine';
import {
  chargerCopieDeSecours,
  chargerPartie,
  chargerPartieDAvantLImport,
  chargerPreferences,
  enregistrerImport,
  enregistrerPartie,
  enregistrerPreferences,
  restaurerPartieDAvantLImport,
} from './sauvegarde';

const lou = () => naitre({ prenom: 'Lou', sexe: 'fille' }, 42);
const max = () => naitre({ prenom: 'Max', sexe: 'garcon' }, 7);

beforeEach(async () => {
  await clear();
});

describe('Sauvegarde dans IndexedDB', () => {
  it("n'a rien à charger avant la première Naissance", async () => {
    expect(await chargerPartie()).toBeUndefined();
  });

  it('recharge la dernière partie enregistrée', async () => {
    const apresCalin = appliquerSoin(lou(), 'calin').etat;
    await enregistrerPartie(lou());
    await enregistrerPartie(apresCalin);

    expect(await chargerPartie()).toEqual(apresCalin);
  });

  it('garde la sauvegarde précédente comme copie de secours', async () => {
    const apresCalin = appliquerSoin(lou(), 'calin').etat;
    await enregistrerPartie(lou());
    await enregistrerPartie(apresCalin);

    expect(await chargerCopieDeSecours()).toEqual(lou());
  });

  it("remplacer la partie (import) garde l'ancienne en copie de secours", async () => {
    await enregistrerPartie(lou());
    await enregistrerPartie(max());

    expect(await chargerPartie()).toEqual(max());
    expect(await chargerCopieDeSecours()).toEqual(lou());
  });

  it("garde la partie d'avant l'import même après les Soins suivants (US 94)", async () => {
    await enregistrerPartie(lou());
    await enregistrerImport(max());
    const apresCalin = appliquerSoin(max(), 'calin').etat;
    await enregistrerPartie(apresCalin);
    await enregistrerPartie(appliquerSoin(apresCalin, 'calin').etat);

    expect(await chargerPartieDAvantLImport()).toEqual(lou());
  });

  it("restaure la partie d'avant l'import, et garde l'importée à sa place", async () => {
    await enregistrerPartie(lou());
    await enregistrerImport(max());

    expect(await restaurerPartieDAvantLImport()).toEqual(lou());
    expect(await chargerPartie()).toEqual(lou());
    expect(await chargerPartieDAvantLImport()).toEqual(max());
  });

  it("n'a rien à restaurer sans import", async () => {
    await enregistrerPartie(lou());

    expect(await chargerPartieDAvantLImport()).toBeUndefined();
    expect(await restaurerPartieDAvantLImport()).toBeUndefined();
    expect(await chargerPartie()).toEqual(lou());
  });

  it('se rabat sur la copie de secours si la sauvegarde principale est abîmée', async () => {
    await enregistrerPartie(lou());
    await enregistrerPartie(appliquerSoin(lou(), 'calin').etat);
    await set('partie', { version: 1, bebe: 'à moitié écrit' });

    expect(await chargerPartie()).toEqual(lou());
  });

  it("n'écrase pas une copie de secours valide par une sauvegarde abîmée", async () => {
    await enregistrerPartie(lou());
    await enregistrerPartie(max());
    await set('partie', 'abîmée');
    await enregistrerPartie(appliquerSoin(lou(), 'calin').etat);

    expect(await chargerCopieDeSecours()).toEqual(lou());
  });
});

describe("Sauvegarde venue d'une version plus récente du jeu (vieil onglet)", () => {
  it("ne la charge pas et ne l'efface pas : elle est gardée en copie", async () => {
    const futur = { ...lou(), version: 2, nouveauChamp: true };
    await set('partie', futur);

    expect(await chargerPartie()).toBeUndefined();
    await enregistrerPartie(max());
    expect(await get('partie-secours')).toEqual(futur);
  });
});

describe('Préférences du Parent (hors instantané)', () => {
  it('donne des valeurs par défaut au premier lancement', async () => {
    const preferences = await chargerPreferences();

    expect(preferences.sauvegarde.dernierExport).toBeNull();
    expect(preferences.sauvegarde.journeesJouees).toBe(0);
    expect(preferences.reglages.guidageMamie).toBe(true);
  });

  it('relit les préférences enregistrées', async () => {
    const preferences = await chargerPreferences();
    const modifiees = { ...preferences, sauvegarde: { ...preferences.sauvegarde, dernierExport: '2026-12-20T18:30:00.000Z' } };
    await enregistrerPreferences(modifiees);

    expect(await chargerPreferences()).toEqual(modifiees);
  });

  it('complète des préférences anciennes ou abîmées avec les valeurs par défaut', async () => {
    await set('preferences', { sauvegarde: { journeesJouees: 3 } });
    expect((await chargerPreferences()).sauvegarde).toMatchObject({ journeesJouees: 3, dernierExport: null });

    await set('preferences', 'nimporte quoi');
    expect((await chargerPreferences()).sauvegarde.journeesJouees).toBe(0);
  });
});
