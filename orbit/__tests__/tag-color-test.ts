import { firstFreeTagColor } from '@/constants/theme';

describe('couleur proposée pour un nouveau tag', () => {
  it('propose indigo quand aucun tag n’existe', () => {
    expect(firstFreeTagColor([])).toBe('indigo');
  });

  it('saute les couleurs déjà prises, dans l’ordre de la palette', () => {
    expect(firstFreeTagColor(['indigo', 'coral'])).toBe('lavender');
    expect(firstFreeTagColor(['indigo', 'lavender', 'plum'])).toBe('coral');
  });

  it('revient à indigo quand les 8 couleurs sont prises', () => {
    expect(firstFreeTagColor(['indigo', 'lavender', 'plum', 'coral', 'amber', 'olive', 'pine', 'ocean'])).toBe('indigo');
  });
});
