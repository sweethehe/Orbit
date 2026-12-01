import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { radius, size, tagColor, textScale } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SubscriptionIconProps = {
  name: string;
  website: string | null;
  // Identifiant de couleur du tag (`tags.color`), ou null sans tag.
  tagColorId: string | null;
  // Version réduite (32 points), pour l'aperçu dans le champ « Site du service » du formulaire.
  small?: boolean;
  // Version agrandie (56 points), en tête de la fiche détail.
  large?: boolean;
};

export function SubscriptionIcon({ name, website, tagColorId, small = false, large = false }: SubscriptionIconProps) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const tileSize = small ? styles.small : large ? styles.large : null;

  if (website && !failed) {
    return (
      <View style={[styles.tile, tileSize, { backgroundColor: colors.surfaceRaised, borderColor: colors.line, borderWidth: 1 }]}>
        <Image
          source={{ uri: `https://www.google.com/s2/favicons?domain=${website}&sz=128` }}
          style={small ? styles.smallImage : large ? styles.largeImage : styles.image}
          onError={() => setFailed(true)}
          accessibilityLabel={name}
        />
      </View>
    );
  }

  return (
    <View style={[styles.tile, tileSize, { backgroundColor: tagColor(tagColorId) }]}>
      {/* Initiale plafonnée : elle tient dans sa tuile de taille fixe. */}
      <AppText
        variant="monogram"
        color={colors.onTag}
        maxFontSizeMultiplier={textScale.standardMax}
        style={small ? styles.smallLetter : large ? styles.largeLetter : null}>
        {name.charAt(0).toUpperCase()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: size.tile,
    height: size.tile,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 28,
    height: 28,
  },
  small: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
  },
  smallImage: {
    width: 18,
    height: 18,
  },
  large: {
    width: size.detailTile,
    height: size.detailTile,
    borderRadius: 18,
  },
  largeImage: {
    width: 34,
    height: 34,
  },
  largeLetter: {
    fontSize: 26,
    lineHeight: 26,
  },
  smallLetter: {
    fontSize: 15,
    lineHeight: 15,
  },
});
