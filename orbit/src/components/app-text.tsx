import { Text, type TextProps } from 'react-native';

import { type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AppTextProps = TextProps & {
  variant?: keyof typeof type;
  color?: string;
};

export function AppText({ variant = 'body', color, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  return <Text style={[type[variant], { color: color ?? colors.ink }, style]} {...rest} />;
}
