import { StyleSheet, View, type ViewStyle } from 'react-native';

import { radius, size, space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// État « Chargement » de la maquette : carte du total, rangée de tags, titre et 4 lignes, en gris.
// Le reflet animé de la maquette n'est pas fait (hors checklist, doc 20, partie 9).
export function HomeSkeleton() {
  const { colors } = useTheme();
  const block = (style: ViewStyle) => <View style={[styles.block, { backgroundColor: colors.skeleton }, style]} />;

  return (
    <View aria-busy aria-label="Chargement de tes abonnements" style={styles.container}>
      {block({ height: 196, borderRadius: radius.xl })}
      {block({ height: 48, borderRadius: radius.pill, marginTop: space[1] })}
      {block({ height: 22, width: 190, marginTop: space[2] })}
      {[0, 1, 2, 3].map((index) => (
        <View key={index} style={[styles.row, { backgroundColor: colors.surfaceRaised, borderColor: colors.cardBorder }]}>
          {block({ width: size.tile, height: size.tile, borderRadius: radius.md })}
          <View style={styles.lines}>
            {block({ height: 14, width: '60%' })}
            {block({ height: 10, width: '40%' })}
          </View>
          {block({ height: 14, width: 56 })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: space[3],
    paddingTop: space[3],
  },
  block: {
    borderRadius: radius.sm,
  },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  lines: {
    flex: 1,
    gap: space[2],
  },
});
