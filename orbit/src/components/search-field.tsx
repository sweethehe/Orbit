import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { fonts, radius, size, space } from '@/constants/theme';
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
    height: size.search,
    borderRadius: radius.pill,
    paddingLeft: 46,
    paddingRight: 48,
    fontFamily: fonts.sansMedium,
    fontSize: 16,
  },
  icon: {
    position: 'absolute',
    left: space[4],
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  clear: {
    position: 'absolute',
    right: 2,
    top: 2,
    width: size.touchMin,
    height: size.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
