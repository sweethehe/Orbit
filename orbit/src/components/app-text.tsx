import { createContext, use } from 'react';
import { Text, type TextProps } from 'react-native';

import { textScale, type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AppTextProps = TextProps & {
  variant?: keyof typeof type;
  color?: string;
};

// Plafond de grossissement donné à tous les textes d'une zone (centre d'un anneau, illustration).
// maxFontSizeMultiplier ne passe que d'un Text à un Text enfant, pas à travers une View : ce contexte
// le transmet aux AppText posés plus bas.
// S'utilise comme <MaxTextScale value={textScale.standardMax}>…</MaxTextScale>.
export const MaxTextScale = createContext<number | undefined>(undefined);

export function AppText({ variant = 'body', color, style, maxFontSizeMultiplier, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const zoneMax = use(MaxTextScale);
  const variantMax = variant === 'titleXl' || variant === 'titleLg' ? textScale.title : textScale.max;
  return (
    <Text
      style={[type[variant], { color: color ?? colors.ink }, style]}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? zoneMax ?? variantMax}
      {...rest}
    />
  );
}
