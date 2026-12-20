import { expect, test } from '@playwright/test';

test('le son se coupe depuis l’en-tête et le reste après rechargement', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByLabel('une fille').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();

  const couperLeSon = page.getByRole('banner').getByRole('button', { name: 'Couper le son' });
  await expect(couperLeSon).toHaveAttribute('aria-pressed', 'false');

  await couperLeSon.click();
  await expect(couperLeSon).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(couperLeSon).toHaveAttribute('aria-pressed', 'true');

  await couperLeSon.click();
  await expect(couperLeSon).toHaveAttribute('aria-pressed', 'false');
});

test('les bruitages sont servis et leurs sources créditées', async ({ page, request }) => {
  await page.goto('./');
  await page.getByText('Crédits').click();
  await expect(page.getByRole('link', { name: /Interface Sounds/ })).toHaveAttribute(
    'href',
    'https://kenney.nl/assets/interface-sounds',
  );
  await expect(page.getByText(/Brahms/)).toBeVisible();

  const reponse = await request.get('./sons/case-pose.mp3');
  expect(reponse.status()).toBe(200);
  expect(reponse.headers()['content-type']).toContain('audio');
});

test('les Soins et le Coucher font leurs sons sans erreur', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text());
  });

  await page.goto('./');
  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByLabel('une fille').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: /Câlin/ }).click();
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(page.getByTestId('case')).toHaveCount(2);
  // Couper le son en pleine berceuse.
  await page.getByRole('button', { name: 'Couper le son' }).click();
  await page.waitForTimeout(300);

  expect(erreurs).toEqual([]);
});
