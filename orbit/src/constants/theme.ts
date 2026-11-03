export const Colors = {
  surface: '#F5F3EE',
  surfaceRaised: '#FFFFFF',
  surfaceSunken: '#ECE9E2',
  line: '#E2DED5',
  lineStrong: '#8A877F',
  ink: '#14152B',
  inkMuted: '#5E6072',
  night: '#16173A',
  onNight: '#F5F3EE',
  onNightMuted: '#B9BBD6',
  nightLine: 'rgba(185, 187, 214, 0.2)',
  lime: '#C8F25A',
  onLime: '#14152B',
  limePressed: '#B3DC45',
  limeSoft: '#EEF9D2',
  limeInk: '#4D5A1A',
  danger: '#BF332B',
  dangerSoft: '#FBE6E4',
  pressed: '#14152B0F',
  scrim: '#0F101473',
  onTag: '#FFFFFF',
} as const;

// Ordre et valeurs à garder identiques à la contrainte CHECK de la table `tags`.
export const TagColors = [
  '#C9372F',
  '#B4317A',
  '#2F62D9',
  '#6B46D6',
  '#0E7A6D',
  '#3F7D20',
  '#A65A08',
  '#5E6072',
] as const;

export type TagColor = (typeof TagColors)[number];

// Avec des polices chargées par useFonts, chaque graisse est une famille distincte :
// on ne règle donc jamais fontWeight, sinon Android simule un gras par-dessus.
export const Fonts = {
  displaySemiBold: 'SpaceGrotesk_600SemiBold',
  displayBold: 'SpaceGrotesk_700Bold',
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
} as const;

export const Typography = {
  amountHero: { fontFamily: Fonts.displaySemiBold, fontSize: 52, lineHeight: 56 },
  titleLg: { fontFamily: Fonts.displaySemiBold, fontSize: 28, lineHeight: 34 },
  titleMd: { fontFamily: Fonts.displaySemiBold, fontSize: 20, lineHeight: 26 },
  amount: { fontFamily: Fonts.displaySemiBold, fontSize: 17, lineHeight: 22 },
  monogram: { fontFamily: Fonts.displayBold, fontSize: 20, lineHeight: 20 },
  bodyLg: { fontFamily: Fonts.sansSemiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: Fonts.sansRegular, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: Fonts.sansSemiBold, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: Fonts.sansMedium, fontSize: 12, lineHeight: 16 },
  overline: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.88,
    textTransform: 'uppercase',
  },
} as const;

export type TypographyVariant = keyof typeof Typography;

export const Spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 22,
  xl: 32,
  pill: 999,
} as const;

export const Shadows = {
  card: '0 1px 2px rgba(20, 21, 43, 0.04)',
  fab: '0 8px 20px rgba(20, 21, 43, 0.18)',
} as const;

export const TouchMin = 44;
