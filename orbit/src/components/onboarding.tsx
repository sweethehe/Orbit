import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  interpolateColor,
  LinearTransition,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { AppText, MaxTextScale } from '@/components/app-text';
import { fonts, motion, radius, size, space, tagColors, textScale } from '@/constants/theme';
import { useLargeText } from '@/hooks/use-large-text';
import { useLock } from '@/hooks/use-lock';
import { useLoop } from '@/hooks/use-loop';
import { useReminders } from '@/hooks/use-reminders';
import { useTheme } from '@/hooks/use-theme';
import { riseIn } from '@/lib/animations';
import { lastSwipeableIndex, type OnboardingStep } from '@/lib/onboarding';

const TEXTS: Record<OnboardingStep, { title: string; text: string }> = {
  overview: {
    title: 'Tous tes abonnements en orbite',
    text: 'Le total du mois et les prochains prélèvements, d’un coup d’œil.',
  },
  savings: {
    title: 'Ne paie plus pour rien',
    text: 'Trois réflexes : suivre la fin de tes essais, ouvrir la page pour résilier, et voir ce que tes pauses te font économiser.',
  },
  gestures: {
    title: 'Les bons gestes',
    text: 'Glisse une ligne vers la gauche pour la supprimer, vers la droite pour la mettre en pause. Appuie longuement sur un tag pour le modifier.',
  },
  reminders: {
    title: 'Ne rate plus aucun prélèvement',
    text: 'Orbit te prévient 3 jours avant et la veille de chaque prélèvement : jamais de surprise sur ton compte, et le temps de résilier ce que tu n’utilises plus.',
  },
  lock: {
    title: 'Garde tes abonnements pour toi',
    text: 'Tes montants, tes dates et tes services restent privés : personne ne peut ouvrir Orbit sans ton visage ou ton empreinte, même avec ton téléphone déverrouillé.',
  },
};

// Points sous l'illustration : en haut de la zone de texte de chaque écran (22 au-dessus, 26 en dessous).
const DOTS_SPACE = 22 + size.dot + 26;

type OnboardingProps = {
  // Figés à l'ouverture : activer les rappels à l'écran 4 ne doit pas faire disparaître cet écran.
  steps: OnboardingStep[];
  onFinish: () => void;
};

export function Onboarding({ steps, onFinish }: OnboardingProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const large = useLargeText();
  const reminders = useReminders();
  const lock = useLock();
  const [index, setIndex] = useState(0);
  // Réponse donnée à l'écran 5 : il affiche alors le résultat et « C'est parti ».
  const [lockChoice, setLockChoice] = useState<'on' | 'later' | null>(null);
  const scrollRef = useRef<Animated.ScrollView>(null);
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  const step = steps[index];
  const last = index === steps.length - 1;
  // Les écrans après celui des rappels n'existent dans le défilement qu'une fois celui-ci passé.
  const pages = steps.slice(0, lastSwipeableIndex(steps, index) + 1);

  function scrollToIndex(target: number) {
    scrollRef.current?.scrollTo({ x: target * width, animated: !reduced });
  }

  function goTo(target: number) {
    setIndex(target);
    scrollToIndex(target);
  }

  function next() {
    if (last) onFinish();
    else goTo(index + 1);
  }

  const lockPending = step === 'lock' && lockChoice === null;
  // « Plus tard » : seulement sur les écrans d'autorisation, tant qu'on n'y a pas répondu.
  const hasLater = step === 'reminders' || lockPending;
  const primaryLabel =
    step === 'reminders'
      ? reminders.blocked
        ? 'Ouvrir les réglages'
        : 'Activer les rappels'
      : lockPending
        ? Platform.OS === 'ios'
          ? 'Activer Face ID'
          : 'Activer l’empreinte'
        : last
          ? 'C’est parti'
          : 'Suivant';

  // Dernier écran : la flèche devient une coche et rebondit (comme les badges), pour qu'on voie la fin.
  // Avec « Réduire les animations », la coche s'affiche sans rebond.
  const finishing = primaryLabel === 'C’est parti';
  const pop = useSharedValue(1);
  useEffect(() => {
    if (!finishing || reduced) return;
    pop.set(
      withSequence(
        withTiming(motion.badgeFrom, { duration: 0 }),
        withTiming(motion.badgeOvershoot, { duration: motion.badgePop * 0.6 }),
        withTiming(1, { duration: motion.badgePop * 0.4 }),
      ),
    );
  }, [finishing, reduced, pop]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  async function onPrimary() {
    if (step === 'reminders') {
      await reminders.enable();
      next();
    } else if (lockPending) {
      setLockChoice((await lock.enable()) ? 'on' : 'later');
    } else {
      next();
    }
  }

  function onLater() {
    if (step === 'lock') setLockChoice('later');
    else next();
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.surface, paddingTop: insets.top, paddingBottom: insets.bottom + space[3] }]}>
      <View style={styles.topBar}>
        <View style={styles.brand} aria-hidden>
          <Svg viewBox="0 0 100 100" width={28} height={28}>
            <Circle cx={50} cy={50} r={34} fill="none" strokeWidth={6} stroke={colors.ink} />
            <Circle cx={50} cy={50} r={9} fill={colors.ink} />
            <Circle cx={74} cy={26} r={10} strokeWidth={5} fill={colors.lime} stroke={colors.surface} />
          </Svg>
          <AppText style={styles.brandName} maxFontSizeMultiplier={textScale.standardMax}>
            Orbit
          </AppText>
        </View>
        <Pressable
          role="button"
          onPress={onFinish}
          style={({ pressed }) => [
            styles.skip,
            { backgroundColor: pressed ? colors.surfaceSunken : colors.surfaceRaised, borderColor: colors.line },
          ]}>
          <AppText variant="label" style={styles.bold}>
            Passer
          </AppText>
        </Pressable>
      </View>

      <View style={styles.pager}>
        <Animated.ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
          // Après un bouton de l'écran 4, l'écran suivant vient d'être ajouté : on s'y rend une fois qu'il existe.
          onContentSizeChange={() => scrollToIndex(index)}>
          {pages.map((pageStep, pageIndex) => (
            // aria-hidden : le lecteur d'écran ne lit que l'écran affiché, pas ceux posés à côté.
            // ScrollView : avec un texte agrandi, le texte de l'écran défile au lieu d'être coupé.
            <ScrollView
              key={pageStep}
              aria-hidden={pageIndex !== index}
              style={[styles.pageScroll, { width }]}
              contentContainerStyle={styles.page}
              alwaysBounceVertical={false}
              showsVerticalScrollIndicator={false}>
              {/* Texte très agrandi : l'illustration, décorative et déjà cachée au lecteur d'écran, laisse
                  sa place au texte. Ses propres textes ne grandissent pas : c'est un dessin. */}
              {large ? null : (
                <Parallax index={pageIndex} width={width} scrollX={scrollX} reduced={reduced}>
                  <MaxTextScale value={textScale.illustration}>
                    <Illustration step={pageStep} active={pageIndex === index} reduced={reduced} lockChoice={lockChoice} />
                  </MaxTextScale>
                </Parallax>
              )}
              <View style={large ? styles.textsLarge : styles.texts}>
                <AppText variant="titleXl" role="heading">
                  {TEXTS[pageStep].title}
                </AppText>
                <AppText color={colors.inkMuted}>{TEXTS[pageStep].text}</AppText>
                {pageStep === 'reminders' && reminders.blocked ? (
                  <View style={[styles.notice, { backgroundColor: colors.bubble }]}>
                    <AppText variant="label" color={colors.bubbleInk}>
                      Les notifications sont coupées dans les réglages.
                    </AppText>
                  </View>
                ) : null}
              </View>
            </ScrollView>
          ))}
        </Animated.ScrollView>

        <View style={large ? styles.dotsInline : styles.dots} aria-label={`${index + 1} sur ${steps.length}`} accessible>
          {steps.map((dotStep, dotIndex) => (
            <Dot key={dotStep} index={dotIndex} width={width} scrollX={scrollX} />
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          role="button"
          onPress={onPrimary}
          style={({ pressed }) => [styles.primary, { backgroundColor: pressed ? colors.limePressed : colors.lime }]}>
          {({ pressed }) => (
            <>
              <AppText variant="bodyLg" color={colors.onLime} style={[styles.bold, styles.primaryLabel]}>
                {primaryLabel}
              </AppText>
              {/* À la pression, la flèche avance de 3 points. */}
              <Animated.View
                style={[
                  styles.arrow,
                  { backgroundColor: colors.night },
                  popStyle,
                  pressed && !finishing && { transform: [{ translateX: motion.nextNudge }] },
                ]}>
                <SymbolView
                  name={
                    finishing
                      ? { ios: 'checkmark', android: 'check', web: 'check' }
                      : { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }
                  }
                  tintColor={colors.lime}
                  size={18}
                />
              </Animated.View>
            </>
          )}
        </Pressable>
        {hasLater ? (
          <Pressable
            role="button"
            onPress={onLater}
            style={({ pressed }) => [styles.later, pressed && { backgroundColor: colors.pressed }]}>
            <AppText variant="bodyLg">Plus tard</AppText>
          </Pressable>
        ) : (
          <View style={styles.later} />
        )}
      </View>
    </View>
  );
}

// L'illustration glisse moins vite que le texte : léger décalage de profondeur (parallaxe).
function Parallax({
  index,
  width,
  scrollX,
  reduced,
  children,
}: {
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  reduced: boolean;
  children: React.ReactNode;
}) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: reduced ? 0 : (scrollX.value - index * width) * 0.3 }],
  }));
  return (
    <Animated.View style={[styles.art, style]} aria-hidden>
      {children}
    </Animated.View>
  );
}

// Le point de l'écran courant s'allonge et fonce, en suivant le doigt.
function Dot({ index, width, scrollX }: { index: number; width: number; scrollX: SharedValue<number> }) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const progress = interpolate(scrollX.value / width, [index - 1, index, index + 1], [0, 1, 0], Extrapolation.CLAMP);
    return {
      width: size.dotWidth + (size.dotActive - size.dotWidth) * progress,
      backgroundColor: interpolateColor(progress, [0, 1], [colors.lineStrong, colors.ink]),
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

type IllustrationProps = { step: OnboardingStep; active: boolean; reduced: boolean; lockChoice: 'on' | 'later' | null };

function Illustration({ step, active, reduced, lockChoice }: IllustrationProps) {
  if (step === 'overview') return <OverviewArt reduced={reduced} />;
  if (step === 'savings') return <SavingsArt active={active} reduced={reduced} />;
  if (step === 'gestures') return <GesturesArt reduced={reduced} />;
  if (step === 'reminders') return <RemindersArt active={active} reduced={reduced} />;
  return <LockArt reduced={reduced} lockChoice={lockChoice} />;
}

// Écran 1 : la carte du total flotte de 6 points ; les trois blocs entrent en cascade.
function OverviewArt({ reduced }: { reduced: boolean }) {
  const { colors } = useTheme();
  const float = useLoop(motion.onboardingFloat, reduced);
  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(float.value, [0, 0.5, 1], [0, -motion.floatDistance, 0]) }],
  }));
  const enter = (rank: number) => riseIn(reduced, motion.onboardingEnter, motion.onboardingDelay + rank * motion.onboardingStagger);
  const bar = [
    { flex: 40, color: tagColors.indigo.color },
    { flex: 13.5, color: tagColors.coral.color },
    { flex: 11, color: tagColors.plum.color },
    { flex: 3, color: tagColors.ocean.color },
  ];

  return (
    <View style={styles.artColumn}>
      <Animated.View entering={enter(0)} style={[styles.limeCard, { backgroundColor: colors.lime }]}>
        <AppText variant="label" color={colors.onLime} style={styles.bold}>
          Ce mois-ci
        </AppText>
        <View style={[styles.plus, { backgroundColor: colors.surfaceRaised }]}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} tintColor={colors.ink} size={16} />
        </View>
      </Animated.View>
      <Animated.View entering={enter(1)} style={styles.nightWrap}>
        <Animated.View style={[styles.nightCard, { backgroundColor: colors.night }, floatStyle]}>
          <View style={styles.spread}>
            <AppText variant="overline" color={colors.onNightMuted}>
              Total mensuel
            </AppText>
            <AppText variant="caption" color={colors.onNightMuted}>
              7 abonnements
            </AppText>
          </View>
          <AppText color={colors.onNight} style={styles.bigAmount}>
            67,58 €
          </AppText>
          <View style={styles.segments}>
            {bar.map((part) => (
              <View key={part.color} style={[styles.segment, { flex: part.flex, backgroundColor: part.color }]} />
            ))}
          </View>
          <AppText variant="caption" color={colors.onNightMuted}>
            {'soit '}
            <AppText variant="caption" color={colors.lime} style={styles.bold}>
              810,96 €
            </AppText>
            {' par an'}
          </AppText>
        </Animated.View>
      </Animated.View>
      <Animated.View entering={enter(2)} style={[styles.demoRow, { backgroundColor: colors.surfaceRaised }]}>
        <View style={[styles.tile, { backgroundColor: tagColors.coral.color }]}>
          <AppText variant="monogram" color={colors.onTag}>
            N
          </AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyLg">Netflix</AppText>
          <View style={[styles.badge, { backgroundColor: colors.dangerSoft }]}>
            <AppText variant="caption" color={colors.danger} style={styles.bold}>
              Demain
            </AppText>
          </View>
        </View>
        <AppText variant="amount">13,49 €</AppText>
      </Animated.View>
    </View>
  );
}

// Écran 2 : essais, « Gérer ou résilier », économies ; la barre de l'essai se remplit.
function SavingsArt({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { colors } = useTheme();
  const fill = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (active && !reduced) fill.value = withTiming(1, { duration: motion.onboardingFill, easing: Easing.out(Easing.cubic) });
  }, [active, reduced, fill]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${83 * fill.value}%` }));

  return (
    <View style={styles.artColumn}>
      <View style={[styles.infoCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}>
        <View style={[styles.infoIcon, { backgroundColor: colors.trialBg }]}>
          <SymbolView name={{ ios: 'gift', android: 'redeem', web: 'redeem' }} tintColor={colors.trialInk} size={20} />
        </View>
        <View style={[styles.flex, styles.infoTexts]}>
          <View style={styles.spread}>
            <AppText variant="label" style={styles.bold}>
              Tes essais gratuits
            </AppText>
            <AppText variant="caption" color={colors.trialInk} style={styles.bold}>
              5 j restants
            </AppText>
          </View>
          <View style={[styles.trialTrack, { backgroundColor: colors.trialBg }]}>
            <Animated.View style={[styles.trialFill, { backgroundColor: colors.trialInk }, fillStyle]} />
          </View>
        </View>
      </View>
      <View style={[styles.infoCard, { backgroundColor: colors.night, borderColor: colors.night }]}>
        <View style={[styles.infoIcon, { backgroundColor: colors.lime }]}>
          <SymbolView
            name={{ ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' }}
            tintColor={colors.onLime}
            size={18}
          />
        </View>
        <View style={styles.flex}>
          <AppText variant="label" color={colors.onNight} style={styles.bold}>
            Gérer ou résilier
          </AppText>
          <AppText variant="caption" color={colors.onNightMuted}>
            La page de ton compte, en un geste
          </AppText>
        </View>
      </View>
      <View style={[styles.infoCard, { backgroundColor: colors.lime, borderColor: colors.lime }]}>
        <View style={[styles.infoIcon, { backgroundColor: colors.night }]}>
          <SymbolView name={{ ios: 'banknote', android: 'savings', web: 'savings' }} tintColor={colors.lime} size={20} />
        </View>
        <View style={styles.flex}>
          <AppText variant="label" color={colors.onLime} style={styles.bold}>
            Tes économies
          </AppText>
          <AppText variant="caption" color={colors.onLime}>
            grâce à tes pauses
          </AppText>
        </View>
        <AppText variant="amount" color={colors.onLime}>
          29,99 € / mois
        </AppText>
      </View>
    </View>
  );
}

// Écran 3 : la ligne glisse à gauche puis à droite en boucle ; un anneau pulse autour du tag.
// Avec « Réduire les animations », c'est une image fixe (F11).
function GesturesArt({ reduced }: { reduced: boolean }) {
  const { colors } = useTheme();
  const swipe = useLoop(motion.demoSwipe, reduced);
  const ring = useLoop(motion.pressRing, reduced);
  const distance = motion.demoSwipeDistance;
  const rowStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          swipe.value,
          [0, 0.08, 0.22, 0.38, 0.5, 0.58, 0.72, 0.88, 1],
          [0, 0, -distance, -distance, 0, 0, distance, distance, 0],
        ),
      },
    ],
  }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0 : interpolate(ring.value, [0, 1], [0.6, 0]),
    transform: [{ scale: interpolate(ring.value, [0, 1], [1, 1.25]) }],
  }));

  return (
    <View style={[styles.gestureCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}>
      <AppText variant="overline" color={colors.inkMuted}>
        Glisse une ligne
      </AppText>
      <View style={styles.swipeBox}>
        <View style={styles.swipePanels}>
          <View style={[styles.panel, { backgroundColor: colors.lime }]}>
            <SymbolView name={{ ios: 'pause.fill', android: 'pause', web: 'pause' }} tintColor={colors.onLime} size={14} />
            <AppText variant="caption" color={colors.onLime} style={styles.bold}>
              Pause
            </AppText>
          </View>
          <View style={[styles.panel, styles.panelRight, { backgroundColor: colors.danger }]}>
            <SymbolView name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }} tintColor={colors.onDanger} size={14} />
            <AppText variant="caption" color={colors.onDanger} style={styles.bold}>
              Supprimer
            </AppText>
          </View>
        </View>
        <Animated.View style={[styles.demoRow, { backgroundColor: colors.surfaceSunken }, rowStyle]}>
          <View style={[styles.tile, { backgroundColor: tagColors.indigo.color }]}>
            <AppText variant="monogram" color={colors.onTag}>
              B
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="bodyLg">Box internet</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              Dans 6 jours
            </AppText>
          </View>
          <AppText variant="amount">29,99 €</AppText>
        </Animated.View>
      </View>
      <View style={styles.spread}>
        <AppText variant="caption" color={colors.inkMuted}>
          → pause
        </AppText>
        <AppText variant="caption" color={colors.inkMuted}>
          supprimer ←
        </AppText>
      </View>
      <View style={[styles.separator, { backgroundColor: colors.line }]} />
      <AppText variant="overline" color={colors.inkMuted}>
        Appuie longuement sur un tag
      </AppText>
      <View style={styles.tagLine}>
        <View>
          <Animated.View style={[styles.chipRing, { borderColor: colors.ink }, ringStyle]} />
          <View style={[styles.chip, { backgroundColor: colors.surfaceRaised, borderColor: colors.lineStrong }]}>
            <View style={[styles.chipDot, { backgroundColor: tagColors.coral.color }]} />
            <AppText variant="label">Streaming</AppText>
          </View>
        </View>
        <SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} tintColor={colors.inkMuted} size={14} />
        <AppText variant="label">Renommer, recolorer</AppText>
      </View>
    </View>
  );
}

// Écran 4 : la cloche et son anneau pulsé ; deux notifications tombent du haut, l'une après l'autre.
// Leurs textes sont ceux des rappels (N1).
function RemindersArt({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { colors } = useTheme();
  const pulse = useLoop(motion.facePulse, reduced);
  const pulseStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0 : interpolate(pulse.value, [0, 1], [0.6, 0]),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [0.85, 1.35]) }],
  }));

  return (
    <View style={styles.artCenter}>
      {/* Les notifications qui arrivent agrandissent le dessin, centré : la cloche remonte alors avec un ressort
          au lieu de sauter. Avec « Réduire les animations », les notifications sont là dès le départ : rien ne bouge. */}
      <Animated.View
        style={styles.bellBox}
        layout={reduced ? undefined : LinearTransition.springify(motion.sheetSpring).dampingRatio(motion.sheetDamping)}>
        <Animated.View style={[styles.bellRing, { borderColor: colors.lime }, pulseStyle]} />
        <View style={[styles.bell, { backgroundColor: colors.lime }]}>
          <SymbolView name={{ ios: 'bell.fill', android: 'notifications', web: 'notifications' }} tintColor={colors.onLime} size={56} />
        </View>
      </Animated.View>
      {/* Montées seulement quand l'écran est affiché, pour qu'on les voie tomber. */}
      {active || reduced ? (
        <>
          <Animated.View
            entering={riseIn(reduced, motion.onboardingDrop, 300, -24)}
            style={[styles.notification, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}>
            <AppText variant="overline" color={colors.inkMuted}>
              Orbit · 9:00
            </AppText>
            <AppText variant="label" style={styles.bold}>
              Netflix, c’est demain
            </AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              13,49 € partent demain. Encore temps de le mettre en pause.
            </AppText>
          </Animated.View>
          <Animated.View
            entering={riseIn(reduced, motion.onboardingDrop, 900, -24)}
            style={[styles.notification, styles.notificationBack, { backgroundColor: colors.surfaceRaised, borderColor: colors.line }]}>
            <AppText variant="label" style={styles.bold}>
              Spotify revient dans 3 jours
            </AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              11,12 € prévus jeudi. Tu l’utilises toujours ?
            </AppText>
          </Animated.View>
        </>
      ) : null}
    </View>
  );
}

// Écran 5 : une ligne de scan parcourt l'icône Face ID ; après la réponse, le résultat s'affiche.
function LockArt({ reduced, lockChoice }: { reduced: boolean; lockChoice: 'on' | 'later' | null }) {
  const { colors } = useTheme();
  const scan = useLoop(motion.faceScan, reduced);
  const scanStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0 : interpolate(scan.value, [0, 0.5, 1], [0.2, 1, 0.2]),
    transform: [{ translateY: interpolate(scan.value, [0, 0.5, 1], [-22, 22, -22]) }],
  }));
  const done = lockChoice === 'on' ? (Platform.OS === 'ios' ? 'Face ID activé' : 'Empreinte activée') : 'Tu pourras l’activer depuis le profil';

  return (
    <View style={styles.artCenter}>
      <View style={[styles.faceBox, { backgroundColor: colors.night }]}>
        <SymbolView name={{ ios: 'faceid', android: 'fingerprint', web: 'fingerprint' }} tintColor={colors.lime} size={96} weight="ultraLight" />
        <Animated.View style={[styles.scanLine, { backgroundColor: colors.lime }, scanStyle]} />
        <View style={[styles.lockBadge, { backgroundColor: colors.lime }]}>
          <SymbolView name={{ ios: 'lock', android: 'lock', web: 'lock' }} tintColor={colors.onLime} size={20} />
        </View>
      </View>
      <View style={styles.privateChips}>
        {['Tes montants', 'Tes dates', 'Tes services'].map((label) => (
          <View key={label} style={[styles.chip, { backgroundColor: colors.surfaceRaised, borderColor: colors.lineStrong }]}>
            <AppText variant="label">{label}</AppText>
          </View>
        ))}
      </View>
      {lockChoice ? (
        <Animated.View entering={riseIn(reduced, motion.badgePop)} style={[styles.badge, styles.doneBadge, { backgroundColor: colors.limeSoft }]}>
          <AppText variant="label" color={colors.limeInk} style={styles.bold}>
            {done}
          </AppText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  bold: {
    fontFamily: fonts.sansBold,
  },
  topBar: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space[6],
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  brandName: {
    fontFamily: fonts.display,
    fontSize: 18,
  },
  skip: {
    minHeight: size.touchMin,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
  pager: {
    flex: 1,
  },
  // Décalée par la parallaxe, l'illustration ne doit pas déborder sur l'écran voisin.
  pageScroll: {
    overflow: 'hidden',
  },
  page: {
    paddingHorizontal: space[6],
    overflow: 'hidden',
  },
  art: {
    height: size.onboardingArt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    marginTop: DOTS_SPACE,
    gap: 10,
  },
  textsLarge: {
    marginTop: space[4],
    gap: 10,
  },
  notice: {
    marginTop: space[1],
    paddingVertical: space[3],
    paddingHorizontal: 14,
    borderRadius: radius.md,
  },
  dots: {
    position: 'absolute',
    top: size.onboardingArt + 22,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space[2],
  },
  // Texte très agrandi : les points se posent sous le texte, dans le flux, au lieu de flotter par-dessus.
  dotsInline: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space[2],
    paddingVertical: space[3],
  },
  dot: {
    height: size.dot,
    borderRadius: radius.pill,
  },
  actions: {
    paddingHorizontal: space[6],
    gap: 6,
  },
  primary: {
    minHeight: size.onboardingButton,
    gap: space[3],
    paddingVertical: space[2],
    borderRadius: radius.pill,
    paddingLeft: 26,
    paddingRight: space[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  primaryLabel: {
    flexShrink: 1,
  },
  arrow: {
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  later: {
    minHeight: size.touchMin,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artColumn: {
    width: 330,
    gap: 10,
  },
  artCenter: {
    width: 340,
    alignItems: 'center',
    gap: 18,
  },
  spread: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  limeCard: {
    paddingTop: 18,
    paddingHorizontal: space[5],
    paddingBottom: 66,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  plus: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nightWrap: {
    marginTop: -64,
    marginHorizontal: 10,
  },
  nightCard: {
    padding: space[5],
    borderRadius: radius.lg,
    gap: 6,
  },
  bigAmount: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.4,
  },
  segments: {
    flexDirection: 'row',
    gap: space[1],
    height: 6,
    marginTop: space[2],
    marginBottom: space[1],
  },
  segment: {
    borderRadius: radius.pill,
  },
  demoRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 14,
    borderRadius: radius.lg,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: space[2],
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  infoCard: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTexts: {
    gap: 5,
  },
  trialTrack: {
    height: 5,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  trialFill: {
    height: 5,
    borderRadius: radius.pill,
  },
  gestureCard: {
    width: 340,
    padding: 18,
    gap: 14,
    borderRadius: 28,
    borderWidth: 1,
  },
  swipeBox: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  swipePanels: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
  },
  panel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space[4],
  },
  panelRight: {
    justifyContent: 'flex-end',
  },
  separator: {
    height: 1,
  },
  tagLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
  },
  chip: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipRing: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  chipDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  bellBox: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellRing: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  bell: {
    width: 140,
    height: 140,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notification: {
    alignSelf: 'stretch',
    gap: 2,
    paddingVertical: space[3],
    paddingHorizontal: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  notificationBack: {
    alignSelf: 'center',
    width: '94%',
    marginTop: -space[2],
    opacity: 0.85,
  },
  faceBox: {
    width: 180,
    height: 180,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    left: 36,
    right: 36,
    top: 88,
    height: 3,
    borderRadius: radius.pill,
  },
  lockBadge: {
    position: 'absolute',
    right: 14,
    bottom: 14,
    width: size.touchMin,
    height: size.touchMin,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space[2],
  },
  doneBadge: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
});
