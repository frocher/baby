/** Le hasard côté application : le moteur ne le lit jamais lui-même, il reçoit une graine. */

export function graineAleatoire(): number {
  const [graine = 0] = crypto.getRandomValues(new Uint32Array(1));
  return graine;
}
