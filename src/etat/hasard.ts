/** Hasard et horloge côté application : le moteur ne les lit jamais lui-même. */

export function graineAleatoire(): number {
  const [graine = 0] = crypto.getRandomValues(new Uint32Array(1));
  return graine;
}

/** Date locale au format AAAA-MM-JJ. */
export function dateLocale(date: Date): string {
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}
