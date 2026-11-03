import {
  normalizeWebsite,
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
    expect(validateEmail('')).toBe('Saisissez votre e-mail.');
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
});
