import { expect, test, type Page } from '@playwright/test';
import { auditer } from './accessibilite';
import { faireNaitre } from './naissance';

async function faireNaitreLou(page: Page) {
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
}

const article = (page: Page, nom: string) =>
  page.getByRole('main').getByRole('listitem').filter({ has: page.getByRole('heading', { name: nom, exact: true }) });

test.describe('sur mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('la Boutique, depuis la barre d\'onglets : Journées restantes, rappel de Mamie, « Refaire le plein »', async ({ page }) => {
    await faireNaitreLou(page);
    const onglets = page.getByRole('navigation', { name: 'Navigation' });
    const sous = page.getByTestId('sous');

    // L'Allocation de la première Journée
    await expect(sous).toHaveText('100 Sous');

    await onglets.getByRole('button', { name: 'Boutique' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Boutique' })).toBeVisible();
    await expect(page.getByRole('button', { name: '＋ Soin' })).toBeHidden();

    // Le Trousseau : 3 Journées de couches et de lait, pas de produits de toilette
    await expect(article(page, 'Couches')).toContainText('3 Journées restantes');
    await expect(article(page, 'Lait')).toContainText('3 Journées restantes');
    await expect(article(page, 'Produits de toilette')).toContainText('plus rien');
    await expect(page.getByRole('note')).toContainText('produits de toilette');
    await auditer(page, 'Boutique avec rappel de Mamie');

    // Acheter ne consomme pas de temps
    await article(page, 'Produits de toilette').getByRole('button', { name: /Acheter/ }).click();
    await expect(sous).toHaveText('20 Sous');
    await expect(article(page, 'Produits de toilette')).toContainText('10 Journées restantes');
    await expect(page.getByRole('note')).toBeHidden();
    await expect(page.getByTestId('heure-bebe')).toHaveText('8 h');

    // Le Bain est désormais possible
    await onglets.getByRole('button', { name: 'Journée' }).click();
    await page.getByRole('button', { name: '＋ Soin' }).click();
    await page.getByRole('dialog', { name: 'Soins' }).getByRole('button', { name: /Bain/ }).click();
    await expect(page.getByTestId('case').nth(0)).toContainText('8 h — Bain');

    // Tout est sauvegardé
    await page.reload();
    await expect(sous).toHaveText('20 Sous');
  });

  test('« Refaire le plein » et l\'équipement, en simple, bon et super', async ({ page }) => {
    await faireNaitreLou(page);
    await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Boutique' }).click();

    // Le Trousseau : un berceau simple ; un biberon coûte une Allocation
    await expect(article(page, 'Berceau')).toContainText('Possédé');
    await expect(article(page, 'Berceau cododo')).toContainText('super');
    await expect(article(page, 'Berceau cododo').getByRole('button', { name: /Acheter/ })).toBeDisabled();
    await article(page, 'Biberon').getByRole('button', { name: 'Acheter (100 Sous)' }).click();
    await expect(article(page, 'Biberon')).toContainText('Possédé');
    await expect(page.getByTestId('sous')).toHaveText('0 Sous');

    // Sans Sous, « Refaire le plein » n'achète rien
    await expect(page.getByRole('button', { name: 'Refaire le plein' })).toBeDisabled();
  });
});

test.describe('sur ordinateur', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('la Boutique depuis le rail ; « Refaire le plein » achète ce qu\'il peut', async ({ page }) => {
    await faireNaitreLou(page);
    await page.getByRole('navigation', { name: 'Navigation' }).getByRole('button', { name: 'Boutique' }).click();
    await expect(page.getByRole('complementary', { name: 'Soins' })).toBeHidden();

    await page.getByRole('button', { name: 'Refaire le plein' }).click();
    await expect(page.getByTestId('sous')).toHaveText('14 Sous');
    await expect(article(page, 'Couches')).toContainText('4 Journées restantes');
    await expect(article(page, 'Lait')).toContainText('4 Journées restantes');
  });
});
