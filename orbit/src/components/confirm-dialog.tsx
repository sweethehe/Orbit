import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { motion, radius, size, space } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useTheme } from '@/hooks/use-theme';

type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
};

// Posée par-dessus l'écran qui l'affiche (fond assombri, carte centrée), comme dans la maquette.
export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel, busy = false }: ConfirmDialogProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const large = useLargeText();

  return (
    // aria-modal (iOS) : VoiceOver ne lit que la fenêtre, pas l'écran posé dessous.
    <View aria-modal style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: colors.scrim }]}>
      {/* La Modal qui l'affiche joue le fondu (fond et carte) ; la carte grossit en plus de 94 % à 100 %
          en 200 ms. Avec « Réduire les animations », il ne reste que le fondu. */}
      <Animated.View
        entering={reduced ? undefined : ZoomIn.duration(motion.dialogIn).withInitialValues({ transform: [{ scale: motion.dialogFrom }] })}
        role="alert"
        aria-label={title}
        style={[styles.card, { backgroundColor: colors.surfaceRaised }]}>
        {/* Avec un texte très agrandi, le message défile au lieu de pousser les boutons hors de l'écran. */}
        <ScrollView style={styles.texts} contentContainerStyle={styles.textsContent}>
          <AppText variant="titleMd" role="heading">
            {title}
          </AppText>
          <AppText color={colors.inkMuted}>{message}</AppText>
        </ScrollView>
        <View style={[styles.actions, large && styles.actionsStacked]}>
          <Pressable
            role="button"
            onPress={onCancel}
            style={({ pressed }) => [
              styles.action,
              large && styles.actionStacked,
              { borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: pressed ? colors.surfaceSunken : colors.surfaceRaised },
              pressed && styles.pressed,
            ]}>
            <AppText variant="bodyLg" style={styles.actionLabel}>
              Annuler
            </AppText>
          </Pressable>
          <Pressable
            role="button"
            testID="confirm-dialog-confirm"
            aria-disabled={busy}
            disabled={busy}
            onPress={onConfirm}
            style={({ pressed }) => [
              styles.action,
              large && styles.actionStacked,
              { backgroundColor: colors.danger },
              pressed && styles.pressed,
              busy && styles.busy,
            ]}>
            <AppText variant="bodyLg" color={colors.onDanger} style={styles.actionLabel}>
              {confirmLabel}
            </AppText>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    justifyContent: 'center',
    paddingHorizontal: space[8],
    paddingVertical: space[8],
  },
  card: {
    flexShrink: 1,
    paddingTop: 22,
    paddingHorizontal: space[5],
    paddingBottom: 14,
    borderRadius: radius.lg,
  },
  texts: {
    flexGrow: 0,
  },
  textsContent: {
    gap: space[2],
  },
  actions: {
    flexDirection: 'row',
    gap: space[3],
    marginTop: space[5],
  },
  // Texte très agrandi : « Supprimer » au-dessus d'« Annuler », chacun sur toute la largeur.
  actionsStacked: {
    flexDirection: 'column-reverse',
  },
  action: {
    flexGrow: 1,
    flexBasis: 0,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    minHeight: size.dialogAction,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    textAlign: 'center',
  },
  actionStacked: {
    flexBasis: 'auto',
  },
  pressed: {
    transform: [{ scale: motion.pressScale }],
  },
  busy: {
    opacity: 0.4,
  },
});
