import { shouldLockOnReturn } from '@/lib/lock';

const now = Date.parse('2026-11-25T10:00:00Z');
const secondsAgo = (seconds: number) => now - seconds * 1000;

describe('shouldLockOnReturn', () => {
  it('ne verrouille pas si l’app n’est pas passée en arrière-plan', () => {
    expect(shouldLockOnReturn(null, now)).toBe(false);
  });

  it('ne verrouille pas après 10 secondes', () => {
    expect(shouldLockOnReturn(secondsAgo(10), now)).toBe(false);
  });

  it('ne verrouille pas à 30 secondes pile : il faut plus de 30 secondes', () => {
    expect(shouldLockOnReturn(secondsAgo(30), now)).toBe(false);
  });

  it('verrouille après 31 secondes', () => {
    expect(shouldLockOnReturn(secondsAgo(31), now)).toBe(true);
  });

  it('verrouille après plusieurs heures', () => {
    expect(shouldLockOnReturn(secondsAgo(3 * 60 * 60), now)).toBe(true);
  });
});
