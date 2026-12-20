import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { auditer } from './accessibilite';
import { faireNaitre, fixerLaGraine } from './naissance';

/** Une Journée de soins ordinaires, puis le Coucher. */
async function journeeOrdinaire(page: Page) {
  for (const soin of [/Nourrir/, /Câlin/, /Nourrir/, /Câlin/]) await page.getByRole('button', { name: soin }).click();
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(page.getByText(/dort à poings fermés/)).toBeVisible();
}

/**
 * Quelques Journées ordinaires ne suffisent pas au seuil du premier sourire (#40) : on exporte la
 * partie, on lui donne l'Épanouissement d'un Bébé bien entouré, on la réimporte.
 */
async function bienEntouree(page: Page) {
  await page.getByRole('button', { name: 'Réglages' }).click();
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter la partie' }).click();
  const contenu = JSON.parse(readFileSync(await (await telechargement).path(), 'utf8'));
  contenu.partie.epanouissement = { alimentation: 150, hygiene: 150, curiosite: 150, langage: 150, motricite: 150 };
  // Et un souvenir : Lou a dansé à 4 semaines.
  contenu.partie.souvenirs = [
    {
      ageSemaines: 4,
      case: {
        minute: 600,
        evenement: 'danse',
        bulle: 'case.danse.babillage.bulle.1',
        voixOff: 'case.danse.voixOff.1',
        expression: 'content',
        scene: 'evenement.danse.0-6',
      },
    },
  ];
  await page.getByLabel('Importer une sauvegarde').setInputFiles({
    name: 'lou.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(contenu)),
  });
  await page.getByRole('button', { name: 'Remplacer' }).click();
}

test('le premier sourire se pose sur la Planche et entre dans l\'Album, en avance', async ({ page }) => {
  // Une graine sans Imprévu au Câlin du quatrième jour ni doudou perdu (#31).
  await fixerLaGraine(page);
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00'));
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');

  // Trois Journées : Lou a 6 semaines, soit 1 mois passé.
  for (const jour of ['21', '22', '23']) {
    await journeeOrdinaire(page);
    await page.clock.setFixedTime(new Date(`2026-12-${jour}T09:00:00`));
    await page.reload();
  }
  await expect(page.getByText('1 mois et 1 semaine')).toBeVisible();
  await bienEntouree(page);
  await expect(page.getByText('1 mois et 1 semaine')).toBeVisible();

  const cases = page.getByTestId('case');
  await page.getByRole('button', { name: /Câlin/ }).click();
  await expect(cases).toHaveCount(2);
  await expect(cases.nth(1)).toContainText('Première fois ! Premier sourire');
  await auditer(page, 'Planche avec une Première fois');

  await page.getByRole('button', { name: 'Album' }).click();
  await expect(page.getByRole('heading', { level: 1, name: "L'Album de Lou" })).toBeVisible();
  const premiereFois = page.getByTestId('album-premiere-fois');
  await expect(premiereFois).toHaveCount(1);
  await expect(premiereFois).toContainText('Premier sourire');
  await expect(premiereFois).toContainText('à 1 mois et 1 semaine');
  await expect(premiereFois).toContainText('en avance !');
  await expect(page.getByText('Premier rire bientôt !')).toBeVisible();
  const souvenir = page.getByTestId('album-souvenir');
  await expect(souvenir).toHaveCount(1);
  await expect(souvenir).toContainText('à 4 semaines');
  await expect(souvenir).toContainText('Hop hop !');
  await expect(page.getByRole('heading', { name: 'Courbe de croissance' })).toBeVisible();
  await expect(page.getByText('50 cm à la naissance, 55 cm aujourd\'hui')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Doudou préféré' })).toHaveCount(0);
  await auditer(page, 'Album');

  await page.getByRole('button', { name: 'Journée' }).click();
  await expect(cases).toHaveCount(2);
});
