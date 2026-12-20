import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { auditer } from './accessibilite';
import { faireNaitre, fixerLaGraine } from './naissance';

/**
 * Amène Lou à 34 mois et 2 semaines : on exporte sa partie, on la vieillit dans le fichier, on la
 * réimporte (le jour de jeu d'hier ouvre la Journée suivante : la veille de la Rentrée).
 */
async function presqueATroisAns(page: Page) {
  await page.getByRole('button', { name: /Câlin/ }).click();
  await page.getByRole('button', { name: 'Réglages' }).click();
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter la partie' }).click();
  const contenu = JSON.parse(readFileSync(await (await telechargement).path(), 'utf8'));
  contenu.partie.bebe.ageSemaines = 150;
  contenu.partie.journee.jour = '2026-12-19';
  contenu.partie.mamie.premiereJournee = false;
  await page.getByLabel('Importer une sauvegarde').setInputFiles({
    name: 'lou.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(contenu)),
  });
  await page.getByRole('button', { name: 'Remplacer' }).click();
}

test('la Rentrée : annonce la veille, scène de Rentrée, devinette, Bulletin, paquets, puis le Bébé suivant', async ({ page }) => {
  await fixerLaGraine(page);
  await page.clock.setFixedTime(new Date('2026-12-20T09:00:00'));
  await page.goto('./');
  await faireNaitre(page, 'Lou', 'fille');
  await presqueATroisAns(page);

  // La veille : l'annonce ouvre la Planche.
  await expect(page.getByText('35 mois')).toBeVisible();
  await expect(page.getByTestId('case-mamie')).toContainText("Demain, c'est la Rentrée");
  await page.getByRole('button', { name: /Coucher/ }).click();

  // La dernière Journée se termine par la scène de Rentrée, à la place du Coucher.
  await page.clock.setFixedTime(new Date('2026-12-21T09:00:00'));
  await page.reload();
  await expect(page.getByText('35 mois et 2 semaines')).toBeVisible();
  await page.getByRole('button', { name: /Câlin/ }).click();
  await page.getByRole('button', { name: /Coucher/ }).click();
  await expect(page.getByTestId('case').last()).toContainText('La Rentrée');
  await expect(page.getByRole('button', { name: /Coucher/ })).toHaveCount(0);
  await auditer(page, 'scène de Rentrée');

  // « Devine sa Personnalité » avant la révélation.
  await page.getByRole('button', { name: /devine la Personnalité de Lou/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'La Rentrée de Lou' })).toBeVisible();
  await auditer(page, 'devinette');
  await page.getByRole('radiogroup', { name: /passionne/ }).getByLabel('langage').check();
  await page.getByRole('radiogroup', { name: /bouder/ }).getByLabel('motricité').check();
  await page.getByRole('button', { name: 'Révéler sa Personnalité' }).click();

  // Le Bulletin : Mention, Personnalité révélée, devinette, Premières fois, Case de naissance.
  const bulletin = page.getByTestId('bulletin');
  await expect(bulletin.getByTestId('mention')).toContainText('Mention : « À son rythme »');
  await expect(bulletin.getByTestId('personnalite')).toContainText('Ce qui passionne Lou');
  await expect(bulletin.getByTestId('devinette')).toContainText('Tu avais dit langage et motricité');
  await expect(bulletin.getByText('bientôt !').first()).toBeVisible();
  await expect(bulletin.getByTestId('case-naissance')).toBeVisible();
  await expect(page.getByText('Lou a bien grandi, mets son Album à l\'abri.')).toBeVisible();

  // Les paquets s'ouvrent un par un ; la première Rentrée donne le doudou tricoté par Mamie.
  await page.getByRole('button', { name: /Ouvrir un paquet/ }).first().click();
  await expect(page.getByTestId('cadeau').first()).toContainText('le doudou tricoté par Mamie');
  while (await page.getByRole('button', { name: /Ouvrir un paquet/ }).count()) {
    await page.getByRole('button', { name: /Ouvrir un paquet/ }).click();
  }
  await auditer(page, 'Bulletin de Rentrée');
  await page.reload();
  await page.getByRole('button', { name: /Revoir le Bulletin de Lou/ }).click();
  await expect(page.getByTestId('cadeau').first()).toContainText('le doudou tricoté par Mamie');

  // Le Bébé suivant : même écran de Naissance, sans Trousseau ; l'aînée l'accueille.
  await page.getByRole('button', { name: 'Accueillir le Bébé suivant' }).click();
  await page.getByLabel('Son prénom').fill('Sacha');
  await page.getByLabel('un garçon').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: "Oui, c'est lui !" }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Sacha' })).toBeVisible();
  await expect(page.getByTestId('case-mamie')).toContainText('Lou fait les présentations');
  // Une seule Journée à la fois : celle de Sacha commence le lendemain réel de la Rentrée.
  await expect(page.getByTestId('premiere-journee-demain')).toContainText('Sa première Journée commence demain');
  await expect(page.getByRole('button', { name: /Câlin/ })).toHaveCount(0);
  await auditer(page, "accueil par l'aînée");

  // La Famille garde Lou, son Bulletin, son Album, et le Trésor.
  await page.getByRole('button', { name: 'Famille' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'La Famille' })).toBeVisible();
  await expect(page.getByTestId('ancien-bebe')).toHaveCount(1);
  await expect(page.getByTestId('ancien-bebe')).toContainText('Lou');
  await expect(page.getByText('Doudou tricoté par Mamie')).toBeVisible();
  await page.getByText('Le Bulletin de Lou').click();
  await expect(page.getByTestId('mention')).toContainText('À son rythme');
  await auditer(page, 'Famille');

  // Le lendemain de la Rentrée, la première Journée de Sacha s'ouvre, à 8 h, sans avoir vieilli.
  await page.clock.setFixedTime(new Date('2026-12-22T09:00:00'));
  await page.reload();
  await page.getByRole('button', { name: 'Journée' }).click();
  await expect(page.getByTestId('premiere-journee-demain')).toHaveCount(0);
  await expect(page.getByTestId('heure-bebe')).toHaveText('8 h');
  await expect(page.getByText('nouveau-né')).toBeVisible();
  await expect(page.getByRole('button', { name: /Câlin/ })).toBeEnabled();
});
