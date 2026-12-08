import { formatEuro, formatShortDate, nextBillingDate, reminder } from '@/lib/billing';
import type { Subscription } from '@/types/database';

type Sub = Pick<Subscription, 'name' | 'price' | 'billing_cycle' | 'start_date' | 'is_trial'>;

// Textes du tableau « Messages de confirmation » du cahier des charges.
// Le « · » sépare le titre du toast de sa deuxième ligne.
export const ERROR_MESSAGE = 'Ça n’a pas marché, réessaie.';
export const OFFLINE_MESSAGE = 'Pas de connexion · Rien n’a été enregistré, réessaie une fois connecté.';

// Un échec sans réseau le dit, pour que l'utilisatrice sache quoi faire avant de réessayer.
export function failureMessage(offline: boolean): string {
  return offline ? OFFLINE_MESSAGE : ERROR_MESSAGE;
}

const inTrial = (sub: Sub, today: Date) => reminder(sub, today).trial;
const due = (sub: Sub, today: Date) => formatShortDate(nextBillingDate(sub, today));

export function addedMessage(sub: Sub, today: Date = new Date()): string {
  return inTrial(sub, today)
    ? `Essai ${sub.name} ajouté · gratuit jusqu’au ${due(sub, today)}`
    : `${sub.name} ajouté · prochain prélèvement le ${due(sub, today)}`;
}

export function editedMessage(sub: Sub, today: Date = new Date()): string {
  return inTrial(sub, today) ? `Essai ${sub.name} modifié` : `${sub.name} modifié`;
}

export function pausedMessage(sub: Sub): string {
  const monthly = sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12;
  return `${sub.name} en pause · ${formatEuro(Math.round(monthly * 100) / 100)} économisés par mois`;
}

export function resumedMessage(sub: Sub, today: Date = new Date()): string {
  return `${sub.name} repris · prochain prélèvement le ${due(sub, today)}`;
}

// Supprimer dans Orbit ne résilie pas chez le service : pour un essai, le toast le rappelle.
export function deletedMessage(sub: Sub, today: Date = new Date()): string {
  return inTrial(sub, today)
    ? `Essai ${sub.name} supprimé · pense à le résilier chez le service`
    : `${sub.name} supprimé d’Orbit`;
}

// « Charger les exemples » n'ajoute que les exemples dont le nom n'est pas déjà dans la liste.
export function examplesMessage(count: number): string {
  if (count === 0) return 'Les exemples sont déjà dans ta liste';
  return count === 1 ? '1 exemple ajouté' : `${count} exemples ajoutés`;
}

// Fenêtre « Supprimer Netflix ? » qui précède la suppression (maquette).
export function deleteConfirmation(sub: Sub, today: Date = new Date()): { title: string; message: string } {
  return {
    title: `Supprimer ${sub.name} ?`,
    message: inTrial(sub, today)
      ? 'L’essai sera retiré d’Orbit, mais pas résilié : pense à le faire chez le service.'
      : 'Il sera retiré d’Orbit et de tes rappels. Ça ne le résilie pas chez le service.',
  };
}
