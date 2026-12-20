import { expect, test, type Page } from '@playwright/test';
import { auditer } from './accessibilite';
import { faireNaitre } from './naissance';

async function tourDesEcrans(page: Page) {
  await page.goto('./');
  await auditer(page, 'écran-titre');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await auditer(page, "Case d'ouverture");
  await page.getByRole('button', { name: 'Le rencontrer' }).click();
  await auditer(page, 'Naissance');
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
  await auditer(page, 'Journée');
}

test.describe('sur ordinateur', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('chaque écran passe l’audit WCAG 2.2 AA', async ({ page }) => {
    await tourDesEcrans(page);
    for (const soin of [/Câlin/, /Nourrir/]) await page.getByRole('button', { name: soin }).click();
    await expect(page.getByTestId('case')).toHaveCount(2);
    await auditer(page, 'Journée avec des Cases');
    const onglets = page.getByRole('navigation', { name: 'Navigation' });
    for (const ecran of ['Boutique', 'Album', 'Réglages']) {
      await onglets.getByRole('button', { name: ecran }).click();
      await auditer(page, ecran);
      if (ecran === 'Réglages') await page.getByRole('button', { name: 'Retour à la Journée' }).click();
    }
  });
});

test.describe('sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('chaque écran passe l’audit WCAG 2.2 AA', async ({ page }) => {
    await tourDesEcrans(page);
    await page.getByRole('button', { name: '＋ Soin' }).click();
    await auditer(page, 'feuille de Soins');
    await page.getByRole('button', { name: /Nourrir/ }).click();
    await expect(page.getByTestId('case')).toHaveCount(1);
    await auditer(page, 'Journée avec une Case');
  });
});
