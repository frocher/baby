import type { FichierExport } from '../etat/instantane';

/** Fait télécharger le fichier exporté par le navigateur. */
export function telecharger(fichier: FichierExport) {
  const url = URL.createObjectURL(new Blob([fichier.contenu], { type: fichier.type }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = fichier.nom;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function exporterEtTelecharger(exporter: () => Promise<FichierExport | undefined>) {
  const fichier = await exporter();
  if (fichier) telecharger(fichier);
}
