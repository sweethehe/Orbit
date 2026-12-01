import type { ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { fonts, radius, size, space, tagColors } from '@/constants/theme';
import { useSheetMotion } from '@/hooks/use-sheet-motion';
import { useTheme } from '@/hooks/use-theme';

type SheetActions = {
  onAccept: () => void;
  onLater: () => void;
};

export function ReminderSheet({ blocked, onAccept, onLater }: SheetActions & { blocked: boolean }) {
  const { colors } = useTheme();
  return (
    <PermissionSheet
      title="Ne rate plus aucun prélèvement"
      message="Orbit te prévient 3 jours avant et la veille de chaque prélèvement : jamais de surprise sur ton compte, et le temps de résilier ce que tu n’utilises plus."
      // Notifications refusées dans les réglages du téléphone : le bouton y mène.
      notice={blocked ? 'Les notifications sont coupées dans les réglages.' : undefined}
      acceptLabel={blocked ? 'Ouvrir les réglages' : 'Activer les rappels'}
      onAccept={onAccept}
      onLater={onLater}
      illustration={
        <View style={[styles.bell, { backgroundColor: colors.limeSoft }]}>
          <Svg viewBox="0 0 24 24" width={48} height={48}>
            <Path
              d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v3.6c0 .7-.25 1.38-.7 1.92L3.6 16.1c-.5.6-.07 1.5.7 1.5h15.4c.77 0 1.2-.9.7-1.5l-1.2-1.58a3 3 0 0 1-.7-1.92V9A6.5 6.5 0 0 0 12 2.5Z"
              fill={colors.limeInk}
            />
            <Path d="M9.4 19.3a2.6 2.6 0 0 0 5.2 0Z" fill={colors.limeInk} />
            <Circle cx={18.3} cy={5.4} r={3.4} strokeWidth={1.6} fill={tagColors.coral.color} stroke={colors.lime} />
          </Svg>
        </View>
      }
    />
  );
}

export function LockSheet({ onAccept, onLater }: SheetActions) {
  const { colors } = useTheme();
  return (
    <PermissionSheet
      title="Garde tes abonnements pour toi"
      message="Tes montants, tes dates et tes services restent privés : personne ne peut ouvrir Orbit sans ton visage ou ton empreinte, même avec ton téléphone déverrouillé."
      acceptLabel={Platform.OS === 'ios' ? 'Activer Face ID' : 'Activer l’empreinte'}
      onAccept={onAccept}
      onLater={onLater}
      illustration={
        <View style={[styles.padlock, { backgroundColor: colors.night }]}>
          <Svg viewBox="0 0 24 24" width={48} height={48} fill="none" stroke={colors.lime} strokeWidth={1.5}>
            <Rect x={4} y={11} width={16} height={10} rx={2.5} />
            <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </Svg>
        </View>
      }
    />
  );
}

type PermissionSheetProps = SheetActions & {
  title: string;
  message: string;
  notice?: string;
  acceptLabel: string;
  illustration: ReactNode;
};

// « Expliquer avant de demander » : la feuille d'Orbit, montrée avant la fenêtre système.
// « Plus tard » la ferme sans déclencher la fenêtre, qui ne peut s'afficher qu'une fois.
function PermissionSheet({ title, message, notice, acceptLabel, illustration, onAccept, onLater }: PermissionSheetProps) {
  const { colors } = useTheme();
  const { sheetStyle, close } = useSheetMotion();
  // La feuille descend avant de se retirer ; « Activer » lance ensuite la fenêtre du système.
  const later = () => close(onLater);
  const accept = () => close(onAccept);
  const insets = useSafeAreaInsets();

  return (
    <Modal visible transparent animationType="fade" onRequestClose={later} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.root}>
        {/* Caché au lecteur d'écran, qui a le bouton « Plus tard » : sinon ce fond était lu en premier. */}
        <Pressable aria-hidden onPress={later} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
        <Animated.View
          role="dialog"
          aria-label={title}
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space[3] + size.sheetBounce }, sheetStyle]}>
          <View style={[styles.handle, { backgroundColor: colors.lineStrong }]} />
          {/* Avec un texte très agrandi, le contenu défile au lieu de sortir par le haut de l'écran. */}
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            <View aria-hidden>{illustration}</View>
            <AppText role="heading" style={styles.title}>
              {title}
            </AppText>
            <AppText color={colors.inkMuted} style={styles.centered}>
              {message}
            </AppText>
            {notice ? (
              <View style={[styles.notice, { backgroundColor: colors.bubble }]}>
                <AppText variant="label" color={colors.bubbleInk}>
                  {notice}
                </AppText>
              </View>
            ) : null}
            <View style={styles.actions}>
              <Button label={acceptLabel} onPress={accept} />
              <Pressable
                role="button"
                onPress={later}
                style={({ pressed }) => [styles.later, pressed && { backgroundColor: colors.pressed }]}>
                <AppText variant="bodyLg">Plus tard</AppText>
              </Pressable>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '94%',
    marginBottom: -size.sheetBounce,
    alignItems: 'center',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  scroll: {
    alignSelf: 'stretch',
    flexShrink: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: space[6],
  },
  handle: {
    width: 36,
    height: 5,
    marginTop: space[2],
    marginBottom: space[6],
    borderRadius: radius.pill,
    opacity: 0.5,
  },
  bell: {
    width: 104,
    height: 104,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padlock: {
    width: 104,
    height: 104,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: space[5],
    marginBottom: space[2],
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    textAlign: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  notice: {
    alignSelf: 'stretch',
    marginTop: 14,
    paddingVertical: space[3],
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  actions: {
    alignSelf: 'stretch',
    marginTop: 22,
    gap: 6,
  },
  later: {
    minHeight: size.touchMin,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
