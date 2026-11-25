export const LOCK_KEY = 'orbit.lock';

const LOCK_AFTER_MS = 30_000;

// Verrouillée au retour seulement après plus de 30 secondes en arrière-plan (N2) :
// un passage éclair dans une autre app ne redemande pas Face ID.
export function shouldLockOnReturn(backgroundAt: number | null, now: number): boolean {
  return backgroundAt !== null && now - backgroundAt > LOCK_AFTER_MS;
}
