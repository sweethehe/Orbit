import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { PlannedNotification } from '@/lib/reminders';

const CHANNEL_ID = 'reminders';
// « Tester un rappel » : un identifiant fixe, pour que la reprogrammation des vrais rappels ne l'annule pas.
const TEST_ID = 'orbit-test';

// Sans ce réglage, une notification qui arrive pendant qu'Orbit est ouverte ne s'affiche pas.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export type NotificationPermission = {
  granted: boolean;
  // La fenêtre système n'a jamais été montrée.
  undetermined: boolean;
  // Refusée sans pouvoir redemander : il faut passer par les réglages du téléphone.
  blocked: boolean;
};

function toPermission(response: Notifications.NotificationPermissionsStatus): NotificationPermission {
  return {
    granted: response.granted,
    undetermined: response.status === 'undetermined',
    blocked: !response.granted && !response.canAskAgain,
  };
}

// Android 13+ n'affiche la fenêtre de permission qu'une fois un canal créé : on le crée d'abord.
export async function setUpNotifications(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Rappels de prélèvement',
    // AndroidImportance est bien exporté (re-export « export * »), mais eslint-plugin-import ne le voit pas.
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function getNotificationPermission(): Promise<NotificationPermission> {
  return toPermission(await Notifications.getPermissionsAsync());
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  return toPermission(await Notifications.requestPermissionsAsync());
}

// Chaque reprogrammation passe après la précédente : sinon deux appels rapprochés
// (un ajout puis son « Annuler ») pourraient mélanger leurs annulations et leurs ajouts.
let queue: Promise<void> = Promise.resolve();

export function scheduleNotifications(planned: PlannedNotification[]): Promise<void> {
  queue = queue
    .then(async () => {
      for (const request of await Notifications.getAllScheduledNotificationsAsync()) {
        if (request.identifier !== TEST_ID) await Notifications.cancelScheduledNotificationAsync(request.identifier);
      }
      for (const notification of planned) {
        await Notifications.scheduleNotificationAsync({
          content: { title: notification.title, body: notification.body, data: { url: notification.url } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: notification.date, channelId: CHANNEL_ID },
        });
      }
    })
    // Un échec ne doit pas bloquer les reprogrammations suivantes : la prochaine ouverture réessaie.
    .catch(() => {});
  return queue;
}

// Outil de démonstration : passe par la même file que les vrais rappels ; une erreur remonte à l'appelant.
export function scheduleTestNotification(notification: PlannedNotification): Promise<void> {
  const scheduled = queue.then(async () => {
    await Notifications.scheduleNotificationAsync({
      identifier: TEST_ID,
      content: { title: notification.title, body: notification.body, data: { url: notification.url } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: notification.date, channelId: CHANNEL_ID },
    });
  });
  queue = scheduled.catch(() => {});
  return scheduled;
}
