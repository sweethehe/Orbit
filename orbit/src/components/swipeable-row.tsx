import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import ReanimatedSwipeable, { SwipeDirection, type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedReaction, useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { SubscriptionRow } from '@/components/subscription-row';
import { fonts, radius, size } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { reminder } from '@/lib/billing';
import type { SubscriptionWithTag } from '@/lib/subscriptions';

// Au-delà de 220 points vers la gauche, relâcher la ligne vaut « Supprimer » (maquette).
const FULL_SWIPE = 220;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type SwipeableRowProps = {
  subscription: SubscriptionWithTag;
  onPress: () => void;
  onTogglePause: () => void;
  onDelete: () => void;
  // Prévient l'accueil qu'une ligne s'ouvre, pour refermer celle qui l'était : une seule ouverte à la fois.
  onOpen: (methods: SwipeableMethods) => void;
  // Aide au geste : la ligne s'entrouvre puis se referme, une seule fois.
  hint?: boolean;
  onHintDone?: () => void;
};

export function SwipeableRow({ subscription, onPress, onTogglePause, onDelete, onOpen, hint, onHintDone }: SwipeableRowProps) {
  const swipeable = useRef<SwipeableMethods>(null);
  const isOpen = useRef(false);
  const [pastFull, setPastFull] = useState(false);
  const reduced = useReducedMotion();
  const paused = subscription.is_paused;
  // Un essai ne se met pas en pause : pas de panneau à droite pour lui.
  const canPause = paused || !reminder(subscription).trial;

  // Avec « Réduire les animations », la ligne ne bouge pas toute seule : le geste reste expliqué
  // par l'écran 3 de la présentation, et les actions passent aussi par VoiceOver et TalkBack.
  useEffect(() => {
    if (!hint || reduced) return;
    const open = setTimeout(() => swipeable.current?.openRight(), 600);
    const close = setTimeout(() => {
      swipeable.current?.close();
      onHintDone?.();
    }, 1500);
    return () => {
      clearTimeout(open);
      clearTimeout(close);
    };
  }, [hint, reduced, onHintDone]);

  function close() {
    swipeable.current?.close();
  }

  return (
    <ReanimatedSwipeable
      ref={swipeable}
      friction={1}
      leftThreshold={48}
      rightThreshold={48}
      overshootLeft={false}
      containerStyle={styles.container}
      renderLeftActions={
        canPause
          ? (_progress, translation) => (
              <PauseAction
                paused={paused}
                translation={translation}
                onPress={() => {
                  close();
                  onTogglePause();
                }}
              />
            )
          : undefined
      }
      renderRightActions={(_progress, translation) => (
        <DeleteAction
          translation={translation}
          onPastFullChange={setPastFull}
          onPress={() => {
            close();
            onDelete();
          }}
        />
      )}
      onSwipeableWillOpen={(direction) => {
        isOpen.current = true;
        if (swipeable.current) onOpen(swipeable.current);
        // LEFT : la ligne est partie vers la gauche. Relâchée au-delà du seuil, on demande la suppression.
        if (direction === SwipeDirection.LEFT && pastFull) {
          close();
          onDelete();
        }
      }}
      onSwipeableClose={() => {
        isOpen.current = false;
      }}>
      <SubscriptionRow
        subscription={subscription}
        // Toucher une ligne ouverte la referme, au lieu d'ouvrir la fiche.
        onPress={() => (isOpen.current ? close() : onPress())}
        accessibilityActions={[
          ...(canPause ? [{ name: 'pause', label: paused ? 'Reprendre' : 'Mettre en pause' }] : []),
          { name: 'delete', label: 'Supprimer' },
        ]}
        onAccessibilityAction={(name) => {
          if (name === 'pause') onTogglePause();
          if (name === 'delete') onDelete();
        }}
      />
    </ReanimatedSwipeable>
  );
}

// Les deux panneaux restent posés sous la ligne, même fermée. Sur Android, une vue qui a un contour
// et des coins arrondis voit son fond rétréci de 0,8 pixel pour laisser place au contour ; en clair,
// notre contour est transparent, et le rouge et le vert dépassaient en liseré. On n'affiche donc un
// panneau que quand la ligne s'écarte de son côté.
function useRevealStyle(translation: SharedValue<number>, side: 'left' | 'right') {
  return useAnimatedStyle(() => ({
    opacity: (side === 'left' ? translation.value > 0 : translation.value < 0) ? 1 : 0,
  }));
}

function PauseAction({ paused, translation, onPress }: { paused: boolean; translation: SharedValue<number>; onPress: () => void }) {
  const { colors } = useTheme();
  const revealStyle = useRevealStyle(translation, 'left');

  return (
    // aria-hidden : invisible tant que la ligne est fermée, le panneau n'est pas lu ; les lecteurs d'écran
    // passent par les actions de la ligne (« Mettre en pause », « Supprimer »).
    <AnimatedPressable aria-hidden onPress={onPress} style={[styles.action, { backgroundColor: colors.lime }, revealStyle]}>
      <SymbolView
        name={paused ? { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' } : { ios: 'pause.fill', android: 'pause', web: 'pause' }}
        tintColor={colors.onLime}
        size={18}
      />
      <AppText variant="caption" color={colors.onLime} style={styles.label}>
        {paused ? 'Reprendre' : 'Pause'}
      </AppText>
    </AnimatedPressable>
  );
}

function DeleteAction({
  translation,
  onPastFullChange,
  onPress,
}: {
  translation: SharedValue<number>;
  onPastFullChange: (past: boolean) => void;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const revealStyle = useRevealStyle(translation, 'right');

  // Suit le doigt sur le fil d'interface et ne prévient l'app que quand le seuil est franchi.
  useAnimatedReaction(
    () => translation.value < -FULL_SWIPE,
    (past, previous) => {
      if (past !== previous) scheduleOnRN(onPastFullChange, past);
    },
  );

  return (
    <AnimatedPressable aria-hidden onPress={onPress} style={[styles.action, { backgroundColor: colors.danger }, revealStyle]}>
      <SymbolView name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }} tintColor={colors.onDanger} size={18} />
      <AppText variant="caption" color={colors.onDanger} style={styles.label}>
        Supprimer
      </AppText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  // Les panneaux d'action prennent les coins arrondis de la ligne.
  container: {
    borderRadius: radius.lg,
  },
  // Arrondis comme la ligne : posés derrière elle, ils ne dépassent pas dans ses coins.
  action: {
    width: size.swipeAction,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontFamily: fonts.sansBold,
  },
});
