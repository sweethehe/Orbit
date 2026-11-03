import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Colors, Radius, TouchMin } from '@/constants/theme';

type SubscriptionIconProps = {
  name: string;
  website: string | null;
  tagColor: string | null;
  // Version réduite (32 points), pour l'aperçu dans le champ « Site du service » du formulaire.
  small?: boolean;
};

export function SubscriptionIcon({ name, website, tagColor, small = false }: SubscriptionIconProps) {
  const [failed, setFailed] = useState(false);
  const size = small && styles.small;

  if (website && !failed) {
    return (
      <View style={[styles.tile, styles.imageTile, size]}>
        <Image
          source={{ uri: `https://www.google.com/s2/favicons?domain=${website}&sz=128` }}
          style={small ? styles.smallImage : styles.image}
          onError={() => setFailed(true)}
          accessibilityLabel={name}
        />
      </View>
    );
  }

  return (
    <View style={[styles.tile, size, { backgroundColor: tagColor ?? Colors.lineStrong }]}>
      <AppText variant="monogram" color={Colors.onTag} style={small && styles.smallLetter}>
        {name.charAt(0).toUpperCase()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: TouchMin,
    height: TouchMin,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageTile: {
    backgroundColor: Colors.surfaceRaised,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  image: {
    width: 28,
    height: 28,
  },
  small: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
  },
  smallImage: {
    width: 18,
    height: 18,
  },
  smallLetter: {
    fontSize: 15,
    lineHeight: 15,
  },
});
