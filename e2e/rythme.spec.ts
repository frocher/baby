import { expect, test } from '@playwright/test';

test('une nouvelle Journée attend le lendemain à 4 h, et le Bébé a 2 semaines de plus', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T21:00:00'));
  await page.goto('./');
  await page.getByLabel('Son prénom').fill('Lou');
  await page.getByLabel('une fille').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();

  const cases = page.getByTestId('case');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(page.getByText('Lou dort à poings fermés. À demain !')).toBeVisible();

  // Encore la même nuit avant 4 h : la Journée reste close.
  await page.clock.setFixedTime(new Date('2026-12-21T03:30:00'));
  await page.reload();
  await expect(cases).toHaveCount(2);
  await expect(page.getByRole('button', { name: /Câlin/ })).toBeDisabled();

  // Le lendemain après 4 h : Planche vierge à 8 h, Soins rouverts, 2 semaines de plus.
  await page.clock.setFixedTime(new Date('2026-12-21T07:00:00'));
  await page.reload();
  await expect(cases).toHaveCount(0);
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h');
  await expect(page.getByText('2 semaines')).toBeVisible();
  await expect(page.getByRole('button', { name: /Câlin/ })).toBeEnabled();
});

test('onglet resté ouvert pendant la nuit : le premier Soin du lendemain ouvre la nouvelle Journée', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-20T21:00:00'));
  await page.goto('./');
  await page.getByLabel('Son prénom').fill('Noé');
  await page.getByLabel('un garçon').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(page.getByTestId('case')).toHaveCount(1);

  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00'));
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(page.getByTestId('case')).toHaveCount(0);
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h');
  await expect(page.getByText('2 semaines')).toBeVisible();
});
