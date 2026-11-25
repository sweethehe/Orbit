import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Modal } from 'react-native';

import { LOCK_TEXT, LockScreen } from '@/components/lock-screen';
import { LockSheet } from '@/components/permission-sheet';
import { LOCK_KEY, shouldLockOnReturn } from '@/lib/lock';

type LockValue = {
  // Verrouillage réellement en place : interrupteur allumé et biométrie configurée.
  enabled: boolean;
  available: boolean;
  locked: boolean;
  toggle: () => void;
};

const LockContext = createContext<LockValue | null>(null);

async function isBiometryAvailable(): Promise<boolean> {
  try {
    const [hasHardware, isEnrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}

export function LockProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState(false);
  const [available, setAvailable] = useState(false);
  const [locked, setLocked] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const backgroundAt = useRef<number | null>(null);
  // La fenêtre Face ID et la saisie du code font quitter l'app un instant : ce n'est pas un départ.
  const authenticating = useRef(false);

  const enabled = stored && available;

  useEffect(() => {
    (async () => {
      const [value, canUse] = await Promise.all([AsyncStorage.getItem(LOCK_KEY).catch(() => null), isBiometryAvailable()]);
      setStored(value === 'true');
      setAvailable(canUse);
      setLocked(value === 'true' && canUse);
      setIsLoaded(true);
    })();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (authenticating.current) return;
      if (state === 'background') {
        backgroundAt.current = Date.now();
        return;
      }
      // « inactive » (iOS : centre de notifications, appel entrant) ne compte pas comme un départ.
      if (state !== 'active') return;
      if (enabled && shouldLockOnReturn(backgroundAt.current, Date.now())) setLocked(true);
      backgroundAt.current = null;
      // Face ID a pu être configuré ou retiré dans les réglages pendant l'absence.
      isBiometryAvailable().then(setAvailable);
    });
    return () => subscription.remove();
  }, [enabled]);

  // Sans disableDeviceFallback, le système propose le code du téléphone après des échecs.
  async function authenticate(): Promise<boolean> {
    authenticating.current = true;
    try {
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: LOCK_TEXT, cancelLabel: 'Annuler' });
      return result.success;
    } catch {
      return false;
    } finally {
      authenticating.current = false;
    }
  }

  function save(next: boolean) {
    setStored(next);
    AsyncStorage.setItem(LOCK_KEY, String(next));
  }

  function toggle() {
    if (!available) return;
    if (enabled) save(false);
    else setSheetVisible(true);
  }

  // L'activation demande une première authentification réussie.
  async function accept() {
    setSheetVisible(false);
    if (await authenticate()) save(true);
  }

  async function unlock() {
    if (await authenticate()) setLocked(false);
  }

  // Évite d'afficher les abonnements une fraction de seconde avant l'écran verrouillé.
  if (!isLoaded) return null;

  return (
    <LockContext value={{ enabled, available, locked, toggle }}>
      {children}
      {sheetVisible ? <LockSheet onAccept={accept} onLater={() => setSheetVisible(false)} /> : null}
      {/* Une Modal passe aussi par-dessus le formulaire, lui-même présenté en modal. */}
      <Modal visible={locked} animationType="none" onRequestClose={() => {}} statusBarTranslucent navigationBarTranslucent>
        <LockScreen onUnlock={unlock} />
      </Modal>
    </LockContext>
  );
}

export function useLock(): LockValue {
  const value = use(LockContext);
  if (!value) throw new Error('useLock doit être utilisé à l’intérieur de LockProvider');
  return value;
}
