import { filterSubscriptions, nameMatches } from '@/lib/search';

const subs = [
  { name: 'Spotify', tag_id: 'music' },
  { name: 'Disney+', tag_id: 'video' },
  { name: 'Salle de sport', tag_id: null },
  { name: 'Télérama', tag_id: 'press' },
  { name: 'Deezer', tag_id: 'music' },
];

describe('recherche par nom', () => {
  it('ignore les majuscules', () => {
    expect(nameMatches('Disney+', 'DISN')).toBe(true);
    expect(nameMatches('Disney+', 'disn')).toBe(true);
  });

  it('ignore les accents, dans les deux sens', () => {
    expect(nameMatches('Télérama', 'telerama')).toBe(true);
    expect(nameMatches('Telerama', 'Télé')).toBe(true);
  });

  it('cherche le texte n’importe où dans le nom', () => {
    expect(nameMatches('Salle de sport', 'sport')).toBe(true);
    expect(nameMatches('Spotify', 'tify')).toBe(true);
    expect(nameMatches('Spotify', 'netflix')).toBe(false);
  });

  it('ignore les espaces autour et laisse tout passer quand le champ est vide', () => {
    expect(nameMatches('Spotify', '  spot  ')).toBe(true);
    expect(nameMatches('Spotify', '')).toBe(true);
    expect(nameMatches('Spotify', '   ')).toBe(true);
  });
});

describe('filtre par tag et recherche', () => {
  it('sans tag ni texte, garde tout dans le même ordre', () => {
    expect(filterSubscriptions(subs, null, '')).toEqual(subs);
  });

  it('filtre par tag en conservant l’ordre', () => {
    expect(filterSubscriptions(subs, 'music', '').map((s) => s.name)).toEqual(['Spotify', 'Deezer']);
  });

  it('combine le tag et la recherche', () => {
    expect(filterSubscriptions(subs, 'music', 'dee').map((s) => s.name)).toEqual(['Deezer']);
    expect(filterSubscriptions(subs, 'video', 'dee')).toEqual([]);
  });

  it('cherche dans tous les tags quand « Tous » est choisi', () => {
    expect(filterSubscriptions(subs, null, 'S').map((s) => s.name)).toEqual(['Spotify', 'Disney+', 'Salle de sport']);
  });

  it('renvoie une liste vide pour un tag sans abonnement', () => {
    expect(filterSubscriptions(subs, 'sport', '')).toEqual([]);
  });
});
