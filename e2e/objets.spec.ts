import { expect, test, type Page } from '@playwright/test';
import { faireNaitre } from './naissance';

async function faireNaitreLou(page: Page) {
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  await expect(page.getByRole('heading', { level: 1, name: 'Lou' })).toBeVisible();
}

const rayon = (page: Page, nom: string) => page.getByRole('region', { name: nom, exact: true });
const article = (page: Page, rayonNom: string, nom: string) =>
  rayon(page, rayonNom).getByRole('listitem').filter({ has: page.getByRole('heading', { name: nom, exact: true }) });

test('jouets, doudous et tenues : acheter, choisir pour Jouer, changer de Coloris, ranger', async ({ page }) => {
  await faireNaitreLou(page);
  const navigation = page.getByRole('navigation', { name: 'Navigation' });
  const panneau = page.getByRole('complementary', { name: 'Soins' });

  // Chaque Journée a sa Météo
  await expect(page.getByTestId('meteo')).toContainText(/Météo : .+/);

  // La Boutique du Stade 0-6 : 6 jouets, 4 livres, 8 doudous, les tenues du Trousseau
  await navigation.getByRole('button', { name: 'Boutique' }).click();
  await expect(rayon(page, 'Jouets').getByRole('listitem')).toHaveCount(6);
  await expect(rayon(page, 'Livres').getByRole('listitem')).toHaveCount(4);
  await expect(rayon(page, 'Doudous').getByRole('listitem')).toHaveCount(8);
  await expect(article(page, 'Doudous', 'Doudou lapin')).toContainText('Possédé');
  await expect(article(page, 'Tenues', "Tenue d'été (0-6 mois)")).toContainText('Possédé');
  await expect(article(page, 'Jouets', 'Hochet')).toContainText('motricité');

  await article(page, 'Jouets', 'Hochet').getByRole('button', { name: 'Acheter (100 Sous)' }).click();
  await expect(article(page, 'Jouets', 'Hochet')).toContainText('Possédé');
  await expect(page.getByTestId('sous')).toHaveText('0 Sous');

  // Le Coloris d'une tenue se change gratuitement
  await article(page, 'Tenues', "Tenue d'hiver (0-6 mois)").getByLabel('Coloris').selectOption({ label: 'Coquelicot' });
  await expect(article(page, 'Tenues', "Tenue d'hiver (0-6 mois)").getByLabel('Coloris')).toHaveValue('coquelicot');

  // Jouer avec le hochet : le Parent choisit le jouet dans les options
  await navigation.getByRole('button', { name: 'Journée' }).click();
  await panneau.getByRole('button', { name: /Jouer/ }).click();
  await expect(panneau.getByRole('radio', { name: 'Hochet' })).toBeChecked();
  await expect(panneau.getByRole('radio', { name: 'Sans rien' })).toBeVisible();
  await panneau.getByRole('button', { name: /Jouer — 15 min/ }).click();
  await expect(page.getByTestId('case').nth(0)).toContainText('8 h — Jouer (Hochet)');

  // Le Câlin prend le seul doudou d'office
  await panneau.getByRole('button', { name: /Câlin/ }).click();
  await expect(page.getByTestId('case').nth(1)).toContainText('8 h 15 — Câlin (Doudou lapin)');

  // Tout est sauvegardé
  await page.reload();
  await navigation.getByRole('button', { name: 'Boutique' }).click();
  await expect(article(page, 'Tenues', "Tenue d'hiver (0-6 mois)").getByLabel('Coloris')).toHaveValue('coquelicot');

  // Un jouet rangé n'est plus proposé
  await article(page, 'Jouets', 'Hochet').getByRole('button', { name: 'Ranger' }).click();
  await expect(article(page, 'Jouets', 'Hochet')).toContainText('Rangé');
  await navigation.getByRole('button', { name: 'Journée' }).click();
  await panneau.getByRole('button', { name: /Jouer/ }).click();
  await expect(panneau.getByRole('radio', { name: 'Hochet' })).toHaveCount(0);
});
