export const PASSWORD_MIN_LENGTH = 6;

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return 'Indique ton e-mail.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Cet e-mail n’est pas valide.';
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'Indique ton mot de passe.';
}

export function validateNewPassword(password: string): string | undefined {
  if (password.length < PASSWORD_MIN_LENGTH) return `${PASSWORD_MIN_LENGTH} caractères minimum.`;
}

export function validatePasswordConfirmation(password: string, confirmation: string): string | undefined {
  if (confirmation !== password) return 'Les mots de passe ne correspondent pas.';
}

export function validateFirstName(firstName: string): string | undefined {
  if (!firstName.trim()) return 'Indique ton prénom.';
}

export function validateLastName(lastName: string): string | undefined {
  if (!lastName.trim()) return 'Indique ton nom.';
}

// « netflix » et « Netflix » sont le même abonnement : ni les majuscules ni les espaces autour ne comptent.
export function sameSubscriptionName(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase('fr') === b.trim().toLocaleLowerCase('fr');
}

// En modification, editedId écarte l'abonnement lui-même : il peut garder son nom.
export function validateSubscriptionName(
  name: string,
  subscriptions: { id: string; name: string }[] = [],
  editedId?: string,
): string | undefined {
  if (!name.trim()) return 'Donne un nom au service, par ex. Spotify.';
  if (name.trim().length > 50) return '50 caractères maximum.';
  if (subscriptions.some((sub) => sub.id !== editedId && sameSubscriptionName(sub.name, name))) return 'Ce nom est déjà pris.';
}

// Accepte « 9,99 » comme « 9.99 » ; renvoie null si le texte n'est pas un prix valide.
export function parsePrice(text: string): number | null {
  const normalized = text.trim().replace(',', '.');
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(normalized)) return null;
  const price = Number(normalized);
  return price > 0 ? price : null;
}

export function validatePrice(text: string): string | undefined {
  if (parsePrice(text) === null) return 'Indique un montant, par ex. 9,99.';
}

// Budget du profil : facultatif. Vide = pas de budget ; sinon un montant comme un prix.
export function validateBudget(text: string): string | undefined {
  if (!text.trim()) return undefined;
  if (parsePrice(text) === null) return 'Indique un montant, par ex. 100.';
}

export function normalizeWebsite(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];
}

export function validateWebsite(text: string): string | undefined {
  if (!text.trim()) return undefined;
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(normalizeWebsite(text))) {
    return 'Ajoute le domaine complet, par ex. deezer.com.';
  }
}

export function validateManageUrl(text: string): string | undefined {
  if (!text.trim()) return undefined;
  if (!/^https:\/\/[^\s/]+\.[^\s]+$/.test(text.trim())) return 'L’adresse doit commencer par https://';
}

// La base refuse deux noms identiques ; l'app refuse aussi « streaming » à côté de « Streaming »,
// comme la maquette, pour éviter deux tags qui se ressemblent.
export function validateTagName(
  name: string,
  tags: { id: string; name: string }[] = [],
  editedId?: string,
): string | undefined {
  const text = name.trim();
  if (!text) return 'Donne un nom au tag.';
  if (text.length > 30) return '30 caractères maximum.';
  const twin = tags.find(
    (tag) => tag.id !== editedId && tag.name.trim().localeCompare(text, 'fr', { sensitivity: 'base' }) === 0,
  );
  if (twin) return `Tu as déjà un tag « ${twin.name} ».`;
}
