/** Valeurs ICU du message `heure` pour une heure du Bébé en minutes depuis minuit. */
export function valeursHeure(minute: number) {
  return {
    heures: Math.floor(minute / 60),
    minutes: String(minute % 60).padStart(2, '0'),
  };
}
