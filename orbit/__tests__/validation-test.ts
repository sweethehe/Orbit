import {
  normalizeWebsite,
  validateFirstName,
  validateLastName,
  validateManageUrl,
  validatePassword,
  parsePrice,
  validateEmail,
  validateNewPassword,
  validatePasswordConfirmation,
  validatePrice,
  validateSubscriptionName,
  validateTagName,
  validateWebsite,
} from '@/lib/validation';

describe('compte', () => {
  it('valide l’e-mail', () => {
    expect(validateEmail('')).toBe('Indique ton e-mail.');
    expect(validateEmail('maelle')).toBe('Cet e-mail n’est pas valide.');
    expect(validateEmail(' maelle@exemple.fr ')).toBeUndefined();
  });

  it('exige 6 caractères pour un nouveau mot de passe', () => {
    expect(validateNewPassword('abc')).toBeDefined();
    expect(validateNewPassword('abcdef')).toBeUndefined();
  });

  it('vérifie la confirmation du mot de passe', () => {
    expect(validatePasswordConfirmation('abcdef', 'abcdeg')).toBe('Les mots de passe ne correspondent pas.');
    expect(validatePasswordConfirmation('abcdef', 'abcdef')).toBeUndefined();
  });
});

describe('nom du service', () => {
  it('refuse un nom vide ou de plus de 50 caractères', () => {
    expect(validateSubscriptionName('   ')).toBeDefined();
    expect(validateSubscriptionName('a'.repeat(51))).toBeDefined();
    expect(validateSubscriptionName('a'.repeat(50))).toBeUndefined();
  });

  it('refuse un nom déjà pris, sans tenir compte des majuscules ni des espaces autour', () => {
    const subs = [
      { id: '1', name: 'Netflix' },
      { id: '2', name: 'Box internet' },
    ];
    expect(validateSubscriptionName('Netflix', subs)).toBe('Ce nom est déjà pris.');
    expect(validateSubscriptionName('  netflix ', subs)).toBe('Ce nom est déjà pris.');
    expect(validateSubscriptionName('BOX INTERNET', subs)).toBe('Ce nom est déjà pris.');
    expect(validateSubscriptionName('Netflix Premium', subs)).toBeUndefined();
  });

  it('laisse un abonnement modifié garder son propre nom', () => {
    const subs = [
      { id: '1', name: 'Netflix' },
      { id: '2', name: 'Spotify' },
    ];
    expect(validateSubscriptionName('netflix', subs, '1')).toBeUndefined();
    expect(validateSubscriptionName('Spotify', subs, '1')).toBe('Ce nom est déjà pris.');
  });
});

describe('prix', () => {
  it.each([
    ['9,99', 9.99],
    ['9.99', 9.99],
    ['10', 10],
    [' 4,5 ', 4.5],
  ])('accepte « %s »', (text, expected) => {
    expect(parsePrice(text)).toBe(expected);
    expect(validatePrice(text)).toBeUndefined();
  });

  it.each(['0', '0,00', '-5', '9,999', 'abc', '9,', ''])('refuse « %s »', (text) => {
    expect(parsePrice(text)).toBeNull();
    expect(validatePrice(text)).toBeDefined();
  });
});

describe('site du service', () => {
  it.each([
    ['https://www.deezer.com', 'deezer.com'],
    ['http://netflix.com/fr/', 'netflix.com'],
    ['WWW.Spotify.com', 'spotify.com'],
    ['open.spotify.com', 'open.spotify.com'],
  ])('nettoie « %s » en « %s »', (text, expected) => {
    expect(normalizeWebsite(text)).toBe(expected);
    expect(validateWebsite(text)).toBeUndefined();
  });

  it('accepte un champ vide (facultatif)', () => {
    expect(validateWebsite('')).toBeUndefined();
  });

  it.each(['netflix', 'deezer .com', 'https://'])('refuse « %s »', (text) => {
    expect(validateWebsite(text)).toBeDefined();
  });
});

describe('nom de tag', () => {
  it('refuse un nom vide ou de plus de 30 caractères', () => {
    expect(validateTagName('')).toBeDefined();
    expect(validateTagName('a'.repeat(31))).toBeDefined();
    expect(validateTagName('Streaming')).toBeUndefined();
  });

  it('refuse un nom de tag déjà pris, sans tenir compte des majuscules ni des accents', () => {
    const tags = [
      { id: 't1', name: 'Streaming' },
      { id: 't2', name: 'Télécom' },
    ];
    expect(validateTagName('streaming', tags)).toBe('Tu as déjà un tag « Streaming ».');
    expect(validateTagName(' TELECOM ', tags)).toBe('Tu as déjà un tag « Télécom ».');
    expect(validateTagName('Musique', tags)).toBeUndefined();
  });

  it('laisse un tag garder son propre nom quand on le modifie', () => {
    expect(validateTagName('Streaming', [{ id: 't1', name: 'Streaming' }], 't1')).toBeUndefined();
  });
});

describe('inscription', () => {
  it('demande le prénom, le nom et le mot de passe', () => {
    expect(validateFirstName(' ')).toBe('Indique ton prénom.');
    expect(validateLastName('')).toBe('Indique ton nom.');
    expect(validateFirstName('Léa')).toBeUndefined();
    expect(validatePassword('')).toBe('Indique ton mot de passe.');
  });
});

describe('lien de gestion', () => {
  it('est facultatif et doit commencer par https://', () => {
    expect(validateManageUrl('')).toBeUndefined();
    expect(validateManageUrl('https://www.netflix.com/account')).toBeUndefined();
    expect(validateManageUrl('http://netflix.com')).toBe('L’adresse doit commencer par https://');
    expect(validateManageUrl('netflix.com')).toBeDefined();
  });
});
