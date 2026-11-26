import AsyncStorage from '@react-native-async-storage/async-storage';

import { ACCOUNT_DELETED_NOTICE, DELETE_ACCOUNT_ERROR, deleteAccount, getSignInNotice } from '@/lib/auth';
import { scheduleNotifications } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@/lib/notifications', () => ({ scheduleNotifications: jest.fn(() => Promise.resolve()) }));
jest.mock('@/lib/supabase', () => ({
  supabase: { functions: { invoke: jest.fn() }, auth: { signOut: jest.fn(() => Promise.resolve({ error: null })) } },
}));

const invoke = supabase.functions.invoke as jest.Mock;
const signOut = supabase.auth.signOut as jest.Mock;

const PREFERENCES: [string, string][] = [
  ['orbit.theme', 'dark'],
  ['orbit.lock', 'true'],
  ['orbit.reminders', '{"enabled":true}'],
  ['orbit.reminders.offers', '{"shown":1}'],
  ['orbit.swipeHintSeen', 'true'],
];
const SESSION_KEY = 'sb-projet-auth-token';

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await AsyncStorage.multiSet([...PREFERENCES, [SESSION_KEY, '{}']]);
});

describe('deleteAccount', () => {
  it('appelle la fonction serveur sans envoyer d’identifiant', async () => {
    invoke.mockResolvedValue({ data: { deleted: true }, error: null });
    await deleteAccount();
    expect(invoke).toHaveBeenCalledWith('delete-account', { method: 'POST' });
  });

  it('après une réussite : rappels annulés, préférences effacées, déconnexion', async () => {
    invoke.mockResolvedValue({ data: { deleted: true }, error: null });
    await deleteAccount();

    expect(scheduleNotifications).toHaveBeenCalledWith([]);
    expect(await AsyncStorage.getAllKeys()).toEqual([SESSION_KEY]);
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(getSignInNotice()).toBe(ACCOUNT_DELETED_NOTICE);
  });

  it('en cas d’échec (réseau ou serveur) : erreur, et rien n’est touché sur le téléphone', async () => {
    invoke.mockResolvedValue({ data: null, error: new Error('Failed to send a request to the Edge Function') });

    await expect(deleteAccount()).rejects.toThrow(DELETE_ACCOUNT_ERROR);
    expect(scheduleNotifications).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem('orbit.lock')).toBe('true');
    expect(await AsyncStorage.getItem('orbit.theme')).toBe('dark');
  });
});
