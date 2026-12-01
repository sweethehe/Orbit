import { SymbolView } from 'expo-symbols';
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { fonts, motion, radius, shadow, size, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fadeOut, riseIn } from '@/lib/animations';

export type ToastData = {
  // « Netflix ajouté · prochain prélèvement le 12 nov. » : avant le « · », le titre ; après, la 2ᵉ ligne.
  message: string;
  action?: { label: string; onPress: () => void };
  error?: boolean;
};

type ShownToast = ToastData & { id: number };

type ToastContextValue = {
  toast: ShownToast | null;
  // Hauteur du toast affiché : plus grande avec un texte agrandi. Le « + » de l'accueil se place au-dessus.
  height: number;
  setHeight: (height: number) => void;
  showToast: (toast: ToastData) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

// Un seul toast à la fois : en montrer un nouveau remplace le précédent et relance les 5 secondes.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ShownToast | null>(null);
  const [height, setHeight] = useState<number>(size.toast);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  }, []);

  const showToast = useCallback((next: ToastData) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ...next, id: Date.now() });
    // VoiceOver et TalkBack lisent le message, même si le regard est ailleurs.
    AccessibilityInfo.announceForAccessibility(next.message.replace(' · ', ', '));
    timer.current = setTimeout(() => setToast(null), motion.toastLife);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return <ToastContext value={{ toast, showToast, hideToast, height, setHeight }}>{children}</ToastContext>;
}

export function useToast(): ToastContextValue {
  const value = use(ToastContext);
  if (!value) throw new Error('useToast doit être utilisé à l’intérieur de ToastProvider');
  return value;
}

// Chaque écran place le toast où il ne cache rien : au-dessus de la barre d'onglets, ou des boutons de la fiche.
// errorsOnly : le formulaire ne montre que ses échecs ; le toast de réussite s'affiche sur l'accueil, où il revient.
export function ToastHost({ bottom, errorsOnly = false }: { bottom: number; errorsOnly?: boolean }) {
  const { toast, hideToast, setHeight } = useToast();
  if (!toast || (errorsOnly && !toast.error)) return null;
  // key : un nouveau toast recrée la carte, ce qui relance la barre des 5 secondes depuis le début.
  return <ToastCard key={toast.id} toast={toast} bottom={bottom} onHide={hideToast} onHeight={setHeight} />;
}

type ToastCardProps = { toast: ShownToast; bottom: number; onHide: () => void; onHeight: (height: number) => void };

function ToastCard({ toast, bottom, onHide, onHeight }: ToastCardProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const remaining = useSharedValue(1);
  const [title, ...rest] = toast.message.split(' · ');

  // La fine barre du bas se vide en 5 secondes, au même rythme que le minuteur. Elle donne le temps
  // qui reste pour « Annuler » : elle continue de se vider avec « Réduire les animations ».
  useEffect(() => {
    remaining.value = withTiming(0, { duration: motion.toastLife, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
  }, [remaining]);
  const barStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: remaining.value }] }));

  return (
    // Monte de 16 points depuis le bas en 200 ms ; s'efface en fondu.
    <Animated.View
      entering={riseIn(reduced, motion.toastIn, 0, 16)}
      exiting={fadeOut(motion.toastIn)}
      onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
      style={[styles.toast, shadow.fab, { bottom, backgroundColor: colors.night }]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: toast.error ? colors.warningOnNight : colors.lime }]}>
          <SymbolView
            name={
              toast.error
                ? { ios: 'exclamationmark', android: 'priority_high', web: 'priority_high' }
                : { ios: 'checkmark', android: 'check', web: 'check' }
            }
            tintColor={colors.onLime}
            size={16}
          />
        </View>
        <View style={styles.texts}>
          <AppText variant="label" color={colors.onNight} style={styles.bold}>
            {title}
          </AppText>
          {rest.length > 0 ? (
            <AppText variant="caption" color={colors.onNightMuted}>
              {rest.join(' · ')}
            </AppText>
          ) : null}
        </View>
        {toast.action ? (
          <Pressable
            role="button"
            onPress={() => {
              onHide();
              toast.action?.onPress();
            }}
            hitSlop={{ top: 2, bottom: 2 }}
            style={({ pressed }) => [
              styles.action,
              { backgroundColor: pressed ? colors.toastActionPressed : colors.toastAction },
            ]}>
            <AppText variant="label" color={colors.lime} style={styles.bold}>
              {toast.action.label}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <Animated.View style={[styles.bar, { backgroundColor: colors.lime }, barStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 14,
    right: 14,
    borderRadius: 24,
    overflow: 'hidden',
  },
  row: {
    minHeight: size.toast,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: 10,
    paddingLeft: space[3],
    paddingRight: 10,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 1,
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
  action: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  // La barre rétrécit vers la gauche (scaleX de 1 à 0, ancrée à gauche).
  bar: {
    height: 3,
    transformOrigin: 'left',
  },
});
