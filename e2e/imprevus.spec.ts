import { expect, test } from '@playwright/test';
import { auditer } from './accessibilite';
import { faireNaitre, fixerLaGraine } from './naissance';

test('un Imprévu se pose en Case haute, son Soin est mis en évidence, et Mamie rassure le Parent', async ({ page }) => {
  await fixerLaGraine(page);
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00'));
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  // Pas d'Imprévu pendant la première Journée, que guide Mamie.
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(page.getByText('Lou dort à poings fermés. À demain !')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00'));
  await page.reload();

  const cases = page.getByTestId('case');
  await page.getByRole('button', { name: /Nourrir/ }).click();
  await expect(cases).toHaveCount(2);
  await expect(cases.nth(1)).toContainText('8 h 30 — Couche sale');
  await expect(cases.nth(1)).toHaveAttribute('data-format', 'portrait');
  await expect(page.getByTestId('replique-evenement')).toContainText('Un imprévu, un petit bonheur ? Pas de panique');

  const changer = page.getByRole('button', { name: /Changer/ });
  await expect(page.getByTestId('imprevu-en-attente')).toHaveText('Imprévu : Couche sale — Changer y répond.');
  await expect(changer).toHaveAttribute('data-imprevu', 'true');
  await expect(changer).toHaveAccessibleDescription('Imprévu : Couche sale — Changer y répond.');
  await auditer(page, 'Imprévu en attente');

  await changer.click();
  await expect(cases).toHaveCount(3);
  await expect(page.locator('[data-imprevu]')).toHaveCount(0);
  await expect(page.getByTestId('imprevu-en-attente')).toBeEmpty();
});
