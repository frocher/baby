import type { Page } from '@playwright/test';

/** Du premier lancement à la première Journée : écran-titre, Case d'ouverture, Naissance, confirmation. */
export async function faireNaitre(page: Page, prenom: string, sexe: 'fille' | 'garcon') {
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Le rencontrer' }).click();
  await page.getByLabel('Son prénom').fill(prenom);
  await page.getByLabel(sexe === 'fille' ? 'une fille' : 'un garçon').check();
  await page.getByRole('button', { name: 'Accueillir ton petit bout' }).click();
  await page.getByRole('button', { name: sexe === 'fille' ? "Oui, c'est elle !" : "Oui, c'est lui !" }).click();
}

/**
 * Fixe la graine de la prochaine Naissance (à appeler avant `page.goto`) : le hasard de la partie
 * (Imprévus, réveils nocturnes…) devient le même à chaque exécution. La graine 3 donne une couche
 * sale au premier Nourrir de la deuxième Journée, et aucun doudou perdu les premiers jours.
 */
export async function fixerLaGraine(page: Page, graine = 3) {
  // Code exécuté dans la page (le tsconfig des e2e n'a pas les types du DOM) : seule la graine
  // de naissance (un Uint32Array d'une case) est remplacée.
  await page.addInitScript(`{
    const original = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (tableau) => {
      if (tableau instanceof Uint32Array && tableau.length === 1) {
        tableau[0] = ${graine};
        return tableau;
      }
      return original(tableau);
    };
  }`);
}
