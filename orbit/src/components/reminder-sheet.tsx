import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { fonts, radius, size, space, tagColors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ReminderSheetProps = {
  // Notifications refusées dans les réglages du téléphone : le bouton y mène.
  blocked: boolean;
  onAccept: () => void;
  onLater: () => void;
};

const TITLE = 'Ne rate plus aucun prélèvement';

// « Expliquer avant de demander » : la feuille d'Orbit, montrée avant la fenêtre système.
// « Plus tard » la ferme sans déclencher la fenêtre, qui ne peut s'afficher qu'une fois.
export function ReminderSheet({ blocked, onAccept, onLater }: ReminderSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onLater} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.root}>
        <Pressable aria-label="Plus tard" onPress={onLater} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
        <View
          role="dialog"
          aria-label={TITLE}
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space[3] }]}>
          <View style={[styles.handle, { backgroundColor: colors.lineStrong }]} />
          <View style={[styles.bell, { backgroundColor: colors.limeSoft }]} aria-hidden>
            <Svg viewBox="0 0 24 24" width={48} height={48}>
              <Path
                d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v3.6c0 .7-.25 1.38-.7 1.92L3.6 16.1c-.5.6-.07 1.5.7 1.5h15.4c.77 0 1.2-.9.7-1.5l-1.2-1.58a3 3 0 0 1-.7-1.92V9A6.5 6.5 0 0 0 12 2.5Z"
                fill={colors.limeInk}
              />
              <Path d="M9.4 19.3a2.6 2.6 0 0 0 5.2 0Z" fill={colors.limeInk} />
              <Circle cx={18.3} cy={5.4} r={3.4} strokeWidth={1.6} fill={tagColors.coral.color} stroke={colors.lime} />
            </Svg>
          </View>
          <AppText role="heading" style={styles.title}>
            {TITLE}
          </AppText>
          <AppText color={colors.inkMuted} style={styles.centered}>
            Orbit te prévient 3 jours avant et la veille de chaque prélèvement : jamais de surprise sur ton compte, et le temps
            de résilier ce que tu n’utilises plus.
          </AppText>
          {blocked ? (
            <View style={[styles.notice, { backgroundColor: colors.bubble }]}>
              <AppText variant="label" color={colors.bubbleInk}>
                Les notifications sont coupées dans les réglages.
              </AppText>
            </View>
          ) : null}
          <View style={styles.actions}>
            <Button label={blocked ? 'Ouvrir les réglages' : 'Activer les rappels'} onPress={onAccept} />
            <Pressable
              role="button"
              onPress={onLater}
              style={({ pressed }) => [styles.later, pressed && { backgroundColor: colors.pressed }]}>
              <AppText variant="bodyLg">Plus tard</AppText>
            </Pressable>
          </View>
        </View>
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
    alignItems: 'center',
    paddingHorizontal: space[6],
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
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
