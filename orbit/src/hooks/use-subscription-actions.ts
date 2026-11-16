import { useCallback } from 'react';

import { useToast } from '@/components/toast';
import { reminder } from '@/lib/billing';
import { deleteSubscription, restoreSubscription, setSubscriptionPaused } from '@/lib/subscriptions';
import { deletedMessage, ERROR_MESSAGE, pausedMessage, resumedMessage } from '@/lib/toast-messages';
import type { Subscription } from '@/types/database';

// Pause, reprise et suppression, chacune avec son toast et son « Annuler ».
// En cas d'échec, l'écran ne change pas et un toast propose « Réessayer ».
export function useSubscriptionActions() {
  const { showToast } = useToast();

  const failed = useCallback(
    (retry: () => void) => showToast({ message: ERROR_MESSAGE, error: true, action: { label: 'Réessayer', onPress: retry } }),
    [showToast],
  );

  const undo = useCallback(
    function run(change: () => Promise<void>) {
      change().catch(() => failed(() => run(change)));
    },
    [failed],
  );

  const togglePause = useCallback(
    async function toggle(sub: Subscription): Promise<boolean> {
      const pausing = !sub.is_paused;
      // Un essai ne se met pas en pause : il continue chez le service quoi qu'il arrive.
      if (pausing && reminder(sub).trial) return false;
      const previous = sub.paused_at;
      try {
        await setSubscriptionPaused(sub.id, pausing ? new Date().toISOString() : null);
      } catch {
        failed(() => toggle(sub));
        return false;
      }
      showToast({
        message: pausing ? pausedMessage(sub) : resumedMessage(sub),
        // Annuler une reprise redonne l'ancienne date de pause, pour garder les économies justes.
        action: { label: 'Annuler', onPress: () => undo(() => setSubscriptionPaused(sub.id, pausing ? null : previous)) },
      });
      return true;
    },
    [failed, showToast, undo],
  );

  const remove = useCallback(
    async function removeOne(sub: Subscription): Promise<boolean> {
      try {
        await deleteSubscription(sub.id);
      } catch {
        failed(() => removeOne(sub));
        return false;
      }
      showToast({
        message: deletedMessage(sub),
        action: { label: 'Annuler', onPress: () => undo(() => restoreSubscription(sub)) },
      });
      return true;
    },
    [failed, showToast, undo],
  );

  return { togglePause, remove, failed, undo };
}
