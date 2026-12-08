import { useCallback } from 'react';

import { useToast } from '@/components/toast';
import { checkOffline } from '@/hooks/use-network';
import { reminder } from '@/lib/billing';
import { buildExamples, EXAMPLE_TAGS } from '@/lib/examples';
import {
  deleteSubscription,
  deleteSubscriptions,
  insertSubscriptions,
  restoreSubscriptions,
  setSubscriptionPaused,
} from '@/lib/subscriptions';
import { createTags } from '@/lib/tags';
import { deletedMessage, examplesMessage, failureMessage, pausedMessage, resumedMessage } from '@/lib/toast-messages';
import { sameSubscriptionName } from '@/lib/validation';
import type { Subscription, Tag } from '@/types/database';

// Pause, reprise et suppression, chacune avec son toast et son « Annuler ».
// En cas d'échec, l'écran ne change pas et un toast propose « Réessayer » ;
// sans réseau, le toast le dit.
export function useSubscriptionActions() {
  const { showToast } = useToast();

  const failed = useCallback(
    async (retry: () => void) => {
      const offline = await checkOffline();
      showToast({ message: failureMessage(offline), error: true, action: { label: 'Réessayer', onPress: retry } });
    },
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
        action: { label: 'Annuler', onPress: () => undo(() => restoreSubscriptions([sub])) },
      });
      return true;
    },
    [failed, showToast, undo],
  );

  // « Charger les exemples » : réutilise les tags qui existent déjà (« streaming » = « Streaming »),
  // crée les autres, puis ajoute les exemples dont le nom n'est pas déjà pris. Ce sont ensuite de vrais abonnements.
  const loadExamples = useCallback(
    async function load(tags: Tag[], subscriptions: Subscription[]): Promise<void> {
      const same = (a: string, b: string) => a.trim().localeCompare(b.trim(), 'fr', { sensitivity: 'base' }) === 0;
      const isNew = (name: string) => !subscriptions.some((sub) => sameSubscriptionName(sub.name, name));
      let added = 0;
      try {
        if (buildExamples(new Date(), {}).some((row) => isNew(row.name))) {
          const missing = EXAMPLE_TAGS.filter((example) => !tags.some((tag) => same(tag.name, example.name)));
          const allTags = [...tags, ...(await createTags(missing))];
          const tagIdByName = Object.fromEntries(
            EXAMPLE_TAGS.map((example) => [example.name, allTags.find((tag) => same(tag.name, example.name))?.id ?? '']),
          );
          const rows = buildExamples(new Date(), tagIdByName).filter((row) => isNew(row.name));
          await insertSubscriptions(rows);
          added = rows.length;
        }
      } catch {
        failed(() => load(tags, subscriptions));
        return;
      }
      showToast({ message: examplesMessage(added) });
    },
    [failed, showToast],
  );

  // « Vider la liste » : supprime tous les abonnements, garde les tags ; « Annuler » les recrée.
  const clearList = useCallback(
    async function clear(subs: Subscription[]): Promise<void> {
      try {
        await deleteSubscriptions(subs.map((sub) => sub.id));
      } catch {
        failed(() => clear(subs));
        return;
      }
      showToast({ message: 'Liste vidée', action: { label: 'Annuler', onPress: () => undo(() => restoreSubscriptions(subs)) } });
    },
    [failed, showToast, undo],
  );

  return { togglePause, remove, loadExamples, clearList, failed, undo };
}
