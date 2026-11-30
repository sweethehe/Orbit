import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { createContext, use, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { AppState, Modal } from 'react-native';

import { LOCK_TEXT, LockScreen } from '@/components/lock-screen';
import { LockSheet } from '@/components/permission-sheet';
import { useSplashPlaying } from '@/hooks/use-splash';
import { LOCK_KEY, shouldLockOnReturn } from '@/lib/lock';

type LockValue = {
  // Verrouillage réellement en place : interrupteur allumé et biométrie configurée.
  enabled: boolean;
  available: boolean;
  locked: boolean;
  toggle: () => void;
  // « Activer Face ID » sans passer par la feuille : écran 5 de la présentation.
  enable: () => Promise<boolean>;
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
  // Au lancement, l'écran verrouillé et Face ID attendent la fin du splash animé.
  const splashPlaying = useSplashPlaying();
  const backgroundAt = useRef<number | null>(null);
  // La fenêtre Face ID et la saisie du code font quitter l'app un instant : ce n'est pas un départ.
  const authenticating = useRef(false);
  // Face ID se lance tout seul une seule fois par verrouillage ; « Déverrouiller » sert à réessayer.
  // Sans ce drapeau, la fin de la fenêtre Face ID (retour au premier plan) la relancerait en boucle.
  const promptPending = useRef(false);

  const enabled = stored && available;

  useEffect(() => {
    (async () => {
      const [value, canUse] = await Promise.all([AsyncStorage.getItem(LOCK_KEY).catch(() => null), isBiometryAvailable()]);
      const lockNow = value === 'true' && canUse;
      promptPending.current = lockNow;
      setStored(value === 'true');
      setAvailable(canUse);
      setLocked(lockNow);
      setIsLoaded(true);
    })();
  }, []);

  // iOS n'empêche pas une seconde demande pendant la première, et ne l'affiche qu'au premier plan.
  const promptOnce = useEffectEvent(() => {
    if (!promptPending.current || authenticating.current || splashPlaying || AppState.currentState !== 'active') return;
    promptPending.current = false;
    unlock();
  });

  useEffect(() => {
    if (locked && !splashPlaying) promptOnce();
  }, [locked, splashPlaying]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (authenticating.current) return;
      if (state === 'background') {
        backgroundAt.current = Date.now();
        return;
      }
      // « inactive » (iOS : centre de notifications, appel entrant) ne compte pas comme un départ.
      if (state !== 'active') return;
      if (enabled && shouldLockOnReturn(backgroundAt.current, Date.now())) {
        promptPending.current = true;
        setLocked(true);
      }
      backgroundAt.current = null;
      // Cas d'un lancement où l'app n'était pas encore au premier plan : la demande attendait.
      promptOnce();
      // Face ID a pu être configuré ou retiré dans les réglages pendant l'absence.
      isBiometryAvailable().then(setAvailable);
    });
    return () => subscription.remove();
  }, [enabled]);

  // Sans disableDeviceFallback, le système propose le code du téléphone après des échecs.
  async function authenticate(): Promise<boolean> {
    if (authenticating.current) return false;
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
  async function enable(): Promise<boolean> {
    const success = await authenticate();
    if (success) save(true);
    return success;
  }

  function accept() {
    setSheetVisible(false);
    enable();
  }

  async function unlock() {
    if (await authenticate()) setLocked(false);
  }

  // Évite d'afficher les abonnements une fraction de seconde avant l'écran verrouillé.
  if (!isLoaded) return null;

  return (
    <LockContext value={{ enabled, available, locked, toggle, enable }}>
      {children}
      {sheetVisible ? <LockSheet onAccept={accept} onLater={() => setSheetVisible(false)} /> : null}
      {/* Une Modal passe aussi par-dessus le formulaire, lui-même présenté en modal. */}
      <Modal visible={locked && !splashPlaying} animationType="none" onRequestClose={() => {}} statusBarTranslucent navigationBarTranslucent>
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
