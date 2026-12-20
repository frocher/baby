import { expect, test } from '@playwright/test';

test('naître, soigner, recharger la page, puis coucher', async ({ page }) => {
  await page.goto('./');

  // Naissance
  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByLabel('une fille').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();

  // En-tête de la Journée
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
  await expect(page.getByText('nouveau-née')).toBeVisible();
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h');
  const jauges = page.getByRole('list', { name: 'Jauges' });
  for (const jauge of ['Énergie', 'Satiété', 'Propreté', 'Amusement']) {
    await expect(jauges.getByRole('listitem').filter({ hasText: jauge })).toContainText('%');
  }

  // Trois Soins, chacun ajoute sa Case
  const cases = page.getByTestId('case');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases).toHaveCount(1);
  await expect(cases.nth(0)).toContainText('8 h — Câlin');
  await page.getByRole('button', { name: /Nourrir/ }).click();
  await expect(cases.nth(1)).toContainText('8 h 10 — Nourrir');
  await page.getByRole('button', { name: /Changer/ }).click();
  await expect(cases.nth(2)).toContainText('8 h 40 — Changer');
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h 55');

  // Recharger restaure exactement la partie, sans relancer les tirages
  const textesAvant = await cases.allInnerTexts();
  const jaugesAvant = await jauges.innerText();
  await page.reload();
  await expect(cases).toHaveCount(3);
  expect(await cases.allInnerTexts()).toEqual(textesAvant);
  expect(await jauges.innerText()).toBe(jaugesAvant);
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h 55');

  // Le Coucher termine la Journée et clôt la Planche
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(cases).toHaveCount(4);
  await expect(cases.nth(3)).toContainText('8 h 55 — Coucher');
  await expect(page.getByText('Lou dort à poings fermés. À demain !')).toBeVisible();
  for (const soin of [/Câlin/, /Nourrir/, /Changer/, /Coucher/]) {
    await expect(page.getByRole('button', { name: soin })).toBeDisabled();
  }

  await page.reload();
  await expect(cases).toHaveCount(4);
  await expect(page.getByRole('button', { name: /Câlin/ })).toBeDisabled();
});
