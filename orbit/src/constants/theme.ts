/**
 * Orbit — thème centralisé.
 * Seul fichier de l'app qui contient des valeurs hexadécimales.
 * Les composants lisent les couleurs via `useTheme()` (voir src/hooks/use-theme.tsx).
 */
import { Platform, TextStyle } from 'react-native';

const light = {
  surface: '#f5f3ee',
  surfaceRaised: '#ffffff',
  cardBorder: 'transparent', // contour des cartes et des lignes : visible en sombre seulement
  surfaceSunken: '#ece9e2',
  line: '#e2ded5', // séparateurs uniquement
  lineStrong: '#8a877f', // bordure de champ au repos (≥ 3:1)
  ink: '#14152b',
  inkMuted: '#5e6072',
  night: '#16173a',
  onNight: '#f5f3ee',
  onNightMuted: '#b9bbd6',
  nightLine: 'rgba(185,187,214,0.2)',
  toastAction: 'rgba(201,223,148,0.14)', // fond du bouton « Annuler » d'un toast
  toastActionPressed: 'rgba(201,223,148,0.28)',
  lime: '#bfe36b', // action : boutons, +, onglet actif
  limePressed: '#afd35c',
  // Barre d'onglets : actif en ink (clair) / lime (sombre)
  navBg: '#ffffff',
  navLine: '#e2ded5',
  navMuted: '#5e6072',
  navActive: '#14152b',
  onLime: '#14152b',
  limeSoft: '#c9df94', // en clair : lime doux plein + texte ink (12,3:1)
  limeInk: '#14152b',
  heroBg: '#bfe36b', // bandeau « Prochain prélèvement » de la fiche détail
  heroInk: '#14152b',
  trialBg: '#ebe8ff',
  trialInk: '#4a35c8',
  bubble: '#ece9e2', // erreur, aucun résultat, notifications coupées
  bubbleInk: '#14152b',
  danger: '#bf332b', // corrigé : 4,71:1 sur dangerSoft
  onDanger: '#ffffff',
  dangerSoft: '#fbe6e4',
  warning: '#a84b07', // « Dans 2–3 jours », budget dépassé (≥ 5:1)
  warningSoft: '#fdf0dc',
  warningOnNight: '#ffb547',
  pressed: 'rgba(20,21,43,0.06)', // voile iOS + ripple Android
  scrim: 'rgba(15,16,20,0.45)',
  skeleton: '#e7e3da',
  skeletonHighlight: '#f3f0e9',
  onTag: '#ffffff',
};

type Palette = typeof light;

const dark: Palette = {
  surface: '#0f1014',
  surfaceRaised: '#1d1e27', // un cran plus clair que surface pour détacher les lignes
  cardBorder: '#2c2e38', // contour fin des cartes et des lignes en sombre
  surfaceSunken: '#08090c',
  line: '#2a2c34',
  lineStrong: '#6d6f80',
  ink: '#f2f1ec',
  inkMuted: '#a3a5b4',
  night: '#1e1f44',
  onNight: '#f5f3ee',
  onNightMuted: '#b9bbd6',
  nightLine: 'rgba(185,187,214,0.2)',
  toastAction: 'rgba(201,223,148,0.14)', // fond du bouton « Annuler » d'un toast
  toastActionPressed: 'rgba(201,223,148,0.28)',
  lime: '#bfe36b',
  limePressed: '#cdea86',
  navBg: '#1a1b21',
  navLine: '#2a2c34',
  navMuted: '#a3a5b4',
  navActive: '#bfe36b',
  onLime: '#14152b',
  limeSoft: '#262d1c',
  limeInk: '#c9df94',
  heroBg: '#262d1c',
  heroInk: '#d3e5a6',
  trialBg: '#262352',
  trialInk: '#c4bcff',
  bubble: '#24252e',
  bubbleInk: '#f2f1ec',
  danger: '#ff7a70',
  onDanger: '#14152b',
  dangerSoft: '#3a1714',
  warning: '#f5a524',
  warningSoft: '#3a2a0c',
  warningOnNight: '#ffb547',
  pressed: 'rgba(242,241,236,0.08)',
  scrim: 'rgba(0,0,0,0.6)',
  skeleton: '#22232b',
  skeletonHighlight: '#2c2d36',
  onTag: '#ffffff',
};

/**
 * Les 8 couleurs proposées à la création d'un tag (colonne tags.color),
 * identiques dans les deux thèmes, toujours avec onTag dessus (≥ 5:1).
 */
export const tagColors = {
  indigo: { label: 'Indigo', color: '#4c4fb8' },
  lavender: { label: 'Lavande', color: '#7352c2' },
  plum: { label: 'Prune', color: '#963d79' },
  coral: { label: 'Corail', color: '#bd4638' },
  amber: { label: 'Ambre', color: '#9c5c0c' },
  olive: { label: 'Olive', color: '#5c6b12' },
  pine: { label: 'Sapin', color: '#1f6b59' },
  ocean: { label: 'Océan', color: '#1d628e' },
} as const;
export type TagColorId = keyof typeof tagColors;
/** Abonnement sans tag : initiale sur gris, « Sans tag » dans les statistiques. */
export const noTagColor = '#5e6072';
export const tagColor = (id?: string | null) => (id && id in tagColors ? tagColors[id as TagColorId].color : noTagColor);
/** Couleur proposée pour un nouveau tag : la première pas encore prise, sinon indigo. */
export const firstFreeTagColor = (used: string[]): TagColorId =>
  (Object.keys(tagColors) as TagColorId[]).find((id) => !used.includes(id)) ?? 'indigo';

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 22, xl: 32, pill: 999 } as const;

export const size = {
  touchMin: 44, // cible minimale
  tile: 44, // tuile favicon / monogramme
  fab: 60,
  field: 52,
  search: 48, // champ « Rechercher un abonnement »
  emptyBubble: 72, // rond des états « aucun résultat »
  stateIcon: 56, // icône de l'état « Pas de connexion »
  bannerIcon: 18, // icône du bandeau « Pas de connexion »
  toast: 60, // hauteur minimale d'un toast
  swipeAction: 96, // largeur des panneaux « Supprimer » et « Pause » d'une ligne glissée
  dialogAction: 48, // boutons Annuler / Supprimer d'une fenêtre de confirmation
  swatch: 32, // rond de couleur de la feuille du tag
  detailTile: 56, // icône de l'abonnement dans la fiche détail
  tabBar: 56, // + insets.bottom
  listBottom: 108, // paddingBottom de la FlatList (+ insets.bottom) : le + ne cache rien
  busyOrbit: 28, // planète d'attente dans un bouton
  sheetBounce: 32, // feuille prolongée sous l'écran : son rebond ne découvre pas le bas
  splashLogo: 128, // logo du lancement, même largeur que l'image du splash natif (app.json)
  splashSatellite: 8,
  onboardingArt: 344, // zone des illustrations de la présentation
  onboardingButton: 60, // « Suivant » : libellé à gauche, flèche dans un rond à droite
  dot: 6, // hauteur des points de la présentation
  dotWidth: 8,
  dotActive: 24, // largeur du point de l'écran courant
} as const;

/** hitSlop pour les puces plus petites que 44. */
export const hitSlop = {
  chip: { top: 2, bottom: 2, left: 0, right: 0 }, // puce 40
  chipSmall: { top: 4, bottom: 4, left: 2, right: 2 }, // puce 36
} as const;

/**
 * Texte agrandi dans les réglages du téléphone. React Native le donne dans `fontScale` : 1 par défaut,
 * 1,353 à la plus grande taille standard d'iOS, jusqu'à 3,571 avec les tailles « Accessibilité »
 * (RCTAccessibilityManager.mm), 2 au plus sur Android.
 */
export const textScale = {
  // Plafond des gros chiffres posés dans une forme de taille fixe (total, anneaux, calendrier) ;
  // au-delà, les éléments côte à côte passent l'un sous l'autre (useLargeText).
  standardMax: 1.353,
  // Plafond de tous les textes : le maximum d'Android. Au-delà, un mot comme « prélèvements »
  // ne tenait plus sur la largeur de l'écran et se coupait en deux.
  max: 2,
  // Plafond des grands titres (titleXl, titleLg), comme le grand titre d'iOS (34 → 60 points) :
  // « Mes abonnements » se coupait en « abonne / ments ».
  title: 1.75,
  // Textes des illustrations (présentation) : un dessin ne grandit pas.
  illustration: 1,
} as const;

/** Noms exposés par @expo-google-fonts (useFonts dans _layout.tsx). */
export const fonts = {
  display: 'SpaceGrotesk_600SemiBold',
  displayBold: 'SpaceGrotesk_700Bold',
  sans: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemi: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
} as const;

const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const type = {
  amountHero: { fontFamily: fonts.display, fontSize: 52, lineHeight: 56, letterSpacing: -1.56, ...tabular },
  splash: { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, letterSpacing: -1 },
  titleXl: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.75 },
  titleLg: { fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },
  titleMd: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  amount: { fontFamily: fonts.display, fontSize: 17, lineHeight: 22, ...tabular },
  monogram: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 20 },
  bodyLg: { fontFamily: fonts.sansSemi, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.sansSemi, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16 },
  overline: { fontFamily: fonts.sansBold, fontSize: 11, lineHeight: 14, letterSpacing: 0.88, textTransform: 'uppercase' },
} satisfies Record<string, TextStyle>;

export const shadow = {
  fab: Platform.select({
    ios: { shadowColor: '#14152b', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 8 } },
    default: { elevation: 6 },
  }),
};

/** Durées du catalogue d'animations (ms) ; toutes réduites à un fondu si useReducedMotion(). */
export const motion = {
  press: 120, pressScale: 0.97,
  toggle: 200, tagSlide: 200, toastIn: 200, toastLife: 5000,
  row: 250, rowStagger: 40, rowStaggerMax: 8,
  badgePop: 300, badgeFrom: 0.8, badgeOvershoot: 1.12, splashFade: 300, themeFade: 300, dialogIn: 200, dialogFrom: 0.94,
  shake: 360, shakeDistance: 6, fabTurn: 250,
  periodSwitch: 400, saveCheck: 400, sheetSpring: 500, sheetDamping: 0.8, sheetClose: 250,
  counter: 600, budgetBar: 600, rings: 700, lockClose: 600,
  busyOrbit: 1200, skeletonShimmer: 1200, emptyOrbit: 8000,
  // Lancement (maquette) : anneau 4 s par tour, satellite du logo 1,6 s, sortie à 3,4 s.
  splashOrbit: 4000, splashSatellite: 1600, splashExitAt: 3400, splashMax: 8000, splashExitScale: 0.92,
  // Ellipse du satellite, en unités du logo (100 × 100) : 42 de part et d'autre, 17 en hauteur (maquette).
  splashSatelliteX: 42, splashSatelliteY: 17,
  // Présentation et verrouillage (maquette).
  onboardingEnter: 500, onboardingStagger: 120, onboardingDelay: 80, onboardingFloat: 5000, onboardingDrop: 700, onboardingFill: 1200,
  demoSwipe: 4200, demoSwipeDistance: 96, floatDistance: 6, nextNudge: 3, tabPop: 300, tabPopScale: 1.15, riseDistance: 8, pressRing: 1600, faceScan: 1800, facePulse: 2400, scanRange: 26, lockShackle: 5,
  // Feuille des rappels après le premier ajout : laisse le temps de lire le toast (maquette).
  reminderOffer: 1600,
} as const;

export const palettes = { light, dark };
export type ColorScheme = keyof typeof palettes;
export type ThemePreference = ColorScheme | 'auto';

export function makeTheme(scheme: ColorScheme) {
  return { scheme, colors: palettes[scheme], tagColors, tagColor, space, radius, size, type, shadow, hitSlop, motion };
}
export type Theme = ReturnType<typeof makeTheme>;

/** Formats français. */
export const formatEUR = (value: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);

/** Rappel affiché sous le nom (règle « Rappel affiché » du cahier des charges). */
export type ReminderTone = 'muted' | 'normal' | 'warning' | 'badge';
export function reminderTone(days: number, isTrial: boolean): ReminderTone {
  if (days <= 1) return 'badge'; // « Aujourd'hui », « Demain », « Fin demain »…
  if (days <= 3) return 'warning';
  if (isTrial || days <= 7) return 'normal';
  return 'muted';
}
export const reminderColor = (tone: ReminderTone, c: Palette) =>
  tone === 'warning' ? c.warning : tone === 'normal' ? c.ink : tone === 'badge' ? c.danger : c.inkMuted;
