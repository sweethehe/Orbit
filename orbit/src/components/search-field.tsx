import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { fonts, radius, size, space, textScale } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchField({ value, onChangeText }: SearchFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View>
      <TextInput
        // Champ d'une seule ligne : il ne peut pas passer à la ligne. Plafonné à la plus grande taille standard,
        // « Rechercher un abonnement » tient en entier ; le lecteur d'écran lit son nom (aria-label).
        maxFontSizeMultiplier={textScale.standardMax}
        role="searchbox"
        aria-label="Rechercher un abonnement"
        placeholder="Rechercher un abonnement"
        placeholderTextColor={colors.inkMuted}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        enterKeyHint="search"
        autoCorrect={false}
        autoCapitalize="none"
        style={[
          styles.input,
          // La place de la croix n'est réservée que quand elle est affichée.
          value ? styles.withClear : null,
          {
            borderColor: focused ? colors.ink : colors.lineStrong,
            borderWidth: focused ? 1.5 : 1,
            backgroundColor: colors.surfaceRaised,
            color: colors.ink,
          },
        ]}
      />
      <View style={styles.icon} pointerEvents="none">
        <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} tintColor={colors.inkMuted} size={18} />
      </View>
      {value ? (
        <Pressable role="button" aria-label="Effacer la recherche" onPress={() => onChangeText('')} style={styles.clear}>
          <SymbolView name={{ ios: 'xmark.circle', android: 'cancel', web: 'cancel' }} tintColor={colors.inkMuted} size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: size.search,
    borderRadius: radius.pill,
    paddingLeft: 46,
    paddingRight: space[4],
    fontFamily: fonts.sansMedium,
    fontSize: 16,
  },
  withClear: {
    paddingRight: 48,
  },
  icon: {
    position: 'absolute',
    left: space[4],
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  // Centrée en hauteur : le champ grandit avec un texte agrandi.
  clear: {
    position: 'absolute',
    right: 2,
    top: 0,
    bottom: 0,
    width: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
