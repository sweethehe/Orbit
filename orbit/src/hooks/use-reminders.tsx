import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';
import { AppState, Linking } from 'react-native';

import { ReminderSheet } from '@/components/permission-sheet';
import { motion } from '@/constants/theme';
import { useLock } from '@/hooks/use-lock';
import { useSplashPlaying } from '@/hooks/use-splash';
import {
  getNotificationPermission,
  requestNotificationPermission,
  scheduleNotifications,
  scheduleTestNotification,
  setUpNotifications,
  type NotificationPermission,
} from '@/lib/notifications';
import {
  DEFAULT_REMINDER_OFFERS,
  DEFAULT_REMINDER_SETTINGS,
  planNotifications,
  shouldOfferReminders,
  testReminder,
  type ReminderOffers,
  type ReminderSettings,
} from '@/lib/reminders';
import { fetchSubscriptions, onSubscriptionsChange } from '@/lib/subscriptions';
import type { Subscription } from '@/types/database';

const SETTINGS_KEY = 'orbit.reminders';
const OFFERS_KEY = 'orbit.reminders.offers';

type Moment = 'threeDays' | 'dayBefore' | 'sameDay';

type RemindersValue = {
  settings: ReminderSettings;
  // Rappels réellement envoyés : interrupteur allumé et permission accordée.
  active: boolean;
  blocked: boolean;
  toggleEnabled: () => void;
  toggleMoment: (moment: Moment) => void;
  // Appelé par le formulaire après l'ajout du premier abonnement.
  offerAfterFirstAdd: () => void;
  // « Activer les rappels » sans passer par la feuille : écran 4 de la présentation.
  enable: () => Promise<void>;
  // « Tester un rappel » du profil : heure de la notification, ou null si la permission est refusée.
  sendTest: (subs: Subscription[]) => Promise<Date | null>;
};

const RemindersContext = createContext<RemindersValue | null>(null);

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    return stored ? { ...fallback, ...JSON.parse(stored) } : fallback;
  } catch {
    return fallback;
  }
}

export function RemindersProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULT_REMINDER_SETTINGS);
  const [offers, setOffers] = useState(DEFAULT_REMINDER_OFFERS);
  const [permission, setPermission] = useState<NotificationPermission>({ granted: false, undetermined: false, blocked: false });
  const [isLoaded, setIsLoaded] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const { locked } = useLock();
  const splashPlaying = useSplashPlaying();

  const active = settings.enabled && permission.granted;

  function saveSettings(next: ReminderSettings) {
    setSettings(next);
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }

  const saveOffers = useCallback((next: ReminderOffers) => {
    setOffers(next);
    AsyncStorage.setItem(OFFERS_KEY, JSON.stringify(next));
  }, []);

  // Proposée d'elle-même (premier ajout, 7 jours après un « Plus tard ») : on le compte.
  const offer = useCallback(
    (current: ReminderOffers) => {
      saveOffers({ ...current, shown: current.shown + 1 });
      setSheetVisible(true);
    },
    [saveOffers],
  );

  useEffect(() => {
    (async () => {
      await setUpNotifications();
      const [storedSettings, storedOffers, currentPermission] = await Promise.all([
        readJson(SETTINGS_KEY, DEFAULT_REMINDER_SETTINGS),
        readJson(OFFERS_KEY, DEFAULT_REMINDER_OFFERS),
        getNotificationPermission(),
      ]);
      setSettings(storedSettings);
      setOffers(storedOffers);
      setPermission(currentPermission);
      setIsLoaded(true);
      if (shouldOfferReminders(storedOffers, 'open', currentPermission.undetermined)) offer(storedOffers);
    })();
    // Déconnexion : cet écran disparaît, et les rappels du compte avec lui.
    return () => {
      scheduleNotifications([]);
    };
  }, [offer]);

  // Seule la prochaine échéance de chaque abonnement est programmée : tout est recalculé
  // à l'ouverture, au retour dans l'app et après chaque modification de la liste.
  const reschedule = useCallback(async () => {
    if (!isLoaded) return;
    if (!active) {
      await scheduleNotifications([]);
      return;
    }
    try {
      await scheduleNotifications(planNotifications(await fetchSubscriptions(), settings));
    } catch {
      // Liste injoignable (réseau) : les rappels déjà programmés restent en place.
    }
  }, [isLoaded, active, settings]);

  useEffect(() => {
    reschedule();
  }, [reschedule]);

  useEffect(() => onSubscriptionsChange(reschedule), [reschedule]);

  // Au retour dans l'app : la permission a pu changer dans les réglages du téléphone.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      getNotificationPermission().then(setPermission);
      reschedule();
    });
    return () => subscription.remove();
  }, [reschedule]);

  // Toucher une notification ouvre l'écran rangé dans ses données (modèle de la doc Expo Router).
  useEffect(() => {
    function redirect(notification: Notifications.Notification) {
      const url = notification.request.content.data?.url;
      if (typeof url === 'string') {
        router.push(url as Href);
        Notifications.clearLastNotificationResponse();
      }
    }

    const response = Notifications.getLastNotificationResponse();
    if (response?.notification) redirect(response.notification);

    const subscription = Notifications.addNotificationResponseReceivedListener((event) => redirect(event.notification));
    return () => subscription.remove();
  }, []);

  function toggleEnabled() {
    if (active) saveSettings({ ...settings, enabled: false });
    else if (permission.granted) saveSettings({ ...settings, enabled: true });
    else setSheetVisible(true);
  }

  function toggleMoment(moment: Moment) {
    if (active) saveSettings({ ...settings, [moment]: !settings[moment] });
  }

  function offerAfterFirstAdd() {
    if (!shouldOfferReminders(offers, 'first-add', permission.undetermined)) return;
    // Laisse le temps au formulaire de se fermer et au toast d'apparaître.
    setTimeout(() => offer(offers), motion.reminderOffer);
  }

  async function enable() {
    if (permission.blocked) {
      Linking.openSettings();
      return;
    }
    const next = await requestNotificationPermission();
    setPermission(next);
    if (next.granted) saveSettings({ ...settings, enabled: true });
  }

  async function sendTest(subs: Subscription[]): Promise<Date | null> {
    const current = permission.granted ? permission : await requestNotificationPermission();
    setPermission(current);
    if (!current.granted) return null;
    const test = testReminder(subs);
    await scheduleTestNotification(test);
    return test.date;
  }

  function accept() {
    setSheetVisible(false);
    enable();
  }

  function later() {
    setSheetVisible(false);
    saveOffers({ ...offers, laterAt: new Date().toISOString() });
  }

  return (
    <RemindersContext value={{ settings, active, blocked: permission.blocked, toggleEnabled, toggleMoment, offerAfterFirstAdd, enable, sendTest }}>
      {children}
      {/* Proposée à l'ouverture : attend la fin du splash et que l'app soit déverrouillée. */}
      {sheetVisible && !locked && !splashPlaying ? <ReminderSheet blocked={permission.blocked} onAccept={accept} onLater={later} /> : null}
    </RemindersContext>
  );
}

export function useReminders(): RemindersValue {
  const value = use(RemindersContext);
  if (!value) throw new Error('useReminders doit être utilisé à l’intérieur de RemindersProvider');
  return value;
}
