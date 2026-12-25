import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { auditer } from './accessibilite';
import { faireNaitre as accueillir } from './naissance';

async function faireNaitre(page: Page, prenom: string) {
  await page.goto('./');
  await accueillir(page, prenom, 'fille');
  await expect(page.getByRole('heading', { level: 1, name: prenom })).toBeVisible();
}

test('exporter la partie, puis la réimporter ici et sur un autre appareil', async ({ page, browser }) => {
  await faireNaitre(page, 'Lou');
  const cases = page.getByTestId('case');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases).toHaveCount(1);

  // Export depuis les Réglages
  await page.getByRole('button', { name: 'Réglages' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Réglages' })).toBeVisible();
  await expect(page.getByText('Jamais exportée')).toBeVisible();
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter la partie' }).click();
  const fichier = await telechargement;
  expect(fichier.suggestedFilename()).toMatch(/^bebe-en-cases-lou-\d{4}-\d{2}-\d{2}\.json$/);
  const chemin = await fichier.path();
  await expect(page.getByText(/Dernier export : le \d+/)).toBeVisible();

  // La partie continue après l'export
  await page.getByRole('button', { name: 'Retour à la Journée' }).click();
  await page.getByRole('button', { name: /Nourrir/ }).click();
  await expect(cases).toHaveCount(2);

  // Import : confirmation, puis retour à la partie exportée
  await page.getByRole('button', { name: 'Réglages' }).click();
  await page.getByLabel('Importer une sauvegarde').setInputFiles(chemin);
  await expect(page.getByText(/Remplacer la partie de Lou par celle de Lou/)).toBeVisible();
  await auditer(page, "confirmation d'import");
  await page.getByRole('button', { name: 'Remplacer' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
  await expect(cases).toHaveCount(1);
  await page.reload();
  await expect(cases).toHaveCount(1);

  // La partie d'avant l'import survit aux Soins suivants, et on peut y revenir
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases).toHaveCount(2);
  await page.getByRole('button', { name: 'Réglages' }).click();
  await expect(page.getByText(/Avant ton dernier import, tu jouais avec Lou/)).toBeVisible();
  await auditer(page, "partie d'avant l'import");
  await page.getByRole('button', { name: 'Revenir à la partie de Lou' }).click();
  await page.getByRole('button', { name: 'Retour à la Journée' }).click();
  await expect(cases).toHaveCount(2);
  await expect(cases.nth(1)).toContainText('Nourrir');

  // Sur un autre appareil : « J'ai déjà une sauvegarde »
  const autreAppareil = await browser.newContext();
  const ailleurs = await autreAppareil.newPage();
  await ailleurs.goto('./');
  await ailleurs.getByRole('button', { name: "J'ai déjà une sauvegarde" }).click();
  await ailleurs.getByLabel('Importer une sauvegarde').setInputFiles(chemin);
  await ailleurs.getByRole('button', { name: 'Reprendre la partie' }).click();
  await expect(ailleurs.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
  await expect(ailleurs.getByTestId('case')).toHaveCount(1);
  await expect(ailleurs.getByTestId('case').first()).toContainText('8 h — Câlin');
  await autreAppareil.close();
});

test("une sauvegarde d'un jour passé reprend sur la Journée suivante", async ({ page }) => {
  await faireNaitre(page, 'Lou');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await page.getByRole('button', { name: 'Réglages' }).click();
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter la partie' }).click();
  const fichier = await telechargement;
  const contenu = JSON.parse(readFileSync(await fichier.path(), 'utf8'));
  contenu.partie.journee.jour = '2020-01-01';

  await page.getByLabel('Importer une sauvegarde').setInputFiles({
    name: 'hier.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(contenu)),
  });
  await page.getByRole('button', { name: 'Remplacer' }).click();
  await expect(page.getByText('2 semaines')).toBeVisible();
  await expect(page.getByTestId('case')).toHaveCount(0);
});

test('un fichier invalide est refusé avec un message clair, sans toucher à la partie', async ({ page }) => {
  await faireNaitre(page, 'Lou');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await page.getByRole('button', { name: 'Réglages' }).click();

  await page.getByLabel('Importer une sauvegarde').setInputFiles({
    name: 'courses.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"lait": 2, "couches": 40}'),
  });
  await expect(page.getByRole('alert')).toHaveText("Ce fichier n'est pas une sauvegarde de Bébé en Cases.");
  await auditer(page, "refus d'import");
  await expect(page.getByRole('button', { name: 'Remplacer' })).toHaveCount(0);

  await page.getByLabel('Importer une sauvegarde').setInputFiles({
    name: 'photo.json',
    mimeType: 'application/json',
    buffer: Buffer.from('ceci n’est pas du JSON'),
  });
  await expect(page.getByRole('alert')).toContainText('illisible');

  await page.getByRole('button', { name: 'Retour à la Journée' }).click();
  await expect(page.getByTestId('case')).toHaveCount(1);
});

test('après le premier Coucher, le jeu demande le stockage persistant et invite à installer', async ({ page }) => {
  // Code exécuté dans la page (le tsconfig des e2e n'a pas les types du DOM).
  await page.addInitScript(
    'navigator.storage.persist = async () => { window.persistanceDemandee = true; return true; };',
  );
  await faireNaitre(page, 'Lou');
  await page.getByRole('button', { name: /Coucher/ }).click();

  const invitation = page.getByRole('region', { name: 'Pour ne jamais perdre Lou…' });
  await expect(invitation).toBeVisible();
  await auditer(page, "invitation à installer");
  expect(await page.evaluate('window.persistanceDemandee')).toBe(true);
  await invitation.getByRole('button', { name: 'Compris' }).click();
  await expect(invitation).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Lou dort à poings fermés. À demain !')).toBeVisible();
  await expect(invitation).toHaveCount(0);
});

test('le jeu est installable et se lance hors ligne', async ({ page, context }) => {
  await page.goto('./');
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
  await page.evaluate('navigator.serviceWorker.ready.then(() => true)');
  await page.reload();
  await expect.poll(() => page.evaluate('!!navigator.serviceWorker.controller')).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Commencer' })).toBeVisible();
  await context.setOffline(false);
});

test('hors ligne, les illustrations du Stade et du suivant restent affichées', async ({ page, context }) => {
  await faireNaitre(page, 'Lou');
  // La réserve se remplit en arrière-plan (script en texte : pas de types du DOM dans les e2e)
  const enReserve = (chemin: string) =>
    page.evaluate(`caches.open('illustrations').then((c) => c.match(new URL('${chemin}', document.baseURI).href)).then((r) => !!r)`);
  await expect.poll(() => enReserve('scenes/premiereFois.premierMot/yeux.webp'), { timeout: 20_000 }).toBe(true);
  await expect.poll(() => enReserve('scenes/colisDeMamie.6-12/yeux.webp'), { timeout: 20_000 }).toBe(true);
  expect(await enReserve('scenes/calin.12-18/scene.webp')).toBe(false);
  // Le service worker prend la main au chargement suivant
  await page.reload();
  await expect.poll(() => page.evaluate('!!navigator.serviceWorker.controller')).toBe(true);

  await context.setOffline(true);
  await page.reload();
  // Une scène jamais vue en ligne
  await page.getByRole('button', { name: /Changer/ }).click();
  const derniere = page.getByTestId('case').last();
  await expect(derniere).toHaveAttribute('data-scene', 'changer.0-6');
  await expect(derniere.locator('img.scene')).toHaveAttribute('src', /^blob:/);
  await expect(derniere.getByTestId('filet')).toHaveCount(0);
  await context.setOffline(false);
});
