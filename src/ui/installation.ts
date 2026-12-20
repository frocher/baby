/**
 * Invite d'installation de la PWA (Chrome, Edge, Android). Safari n'a pas d'API :
 * l'interface montre alors une astuce à la place du bouton.
 */
interface EvenementInstallation extends Event {
  prompt: () => Promise<void>;
}

let invite: EvenementInstallation | undefined;
const abonnes = new Set<() => void>();

export function ecouterInstallation() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    invite = e as EvenementInstallation;
    abonnes.forEach((f) => f());
  });
  window.addEventListener('appinstalled', () => {
    invite = undefined;
    abonnes.forEach((f) => f());
  });
}

export function installationPossible() {
  return invite !== undefined;
}

export function sAbonnerInstallation(f: () => void) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export async function installer() {
  const evenement = invite;
  invite = undefined;
  abonnes.forEach((f) => f());
  await evenement?.prompt();
}
