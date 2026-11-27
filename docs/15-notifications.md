# Étape 15 — Les notifications de rappel

## En une phrase

Orbit **te prévient sur ton téléphone** avant chaque prélèvement : 3 jours avant et la veille (et le jour même si tu le coches), à 9 h 00, même quand l'app est fermée. Avant de demander la permission au téléphone, Orbit explique ce que tu y gagnes avec sa propre feuille, « Ne rate plus aucun prélèvement ».

C'est la fonctionnalité native N1 du cahier des charges, et l'une des deux « fonctionnalités du téléphone » exigées par la checklist du projet final.

---

## 1. Les notions à connaître

Déjà vus : contexte et fournisseur (doc 03), `AsyncStorage` (doc 08b), effet `useEffect` (doc 06), `Modal` et feuille (doc 10), liste d'écouteurs `onSubscriptionsChange` (doc 12), interrupteur `Switch` (doc 14), fonction pure et test (doc 04).

**Notification locale**
Un message que le téléphone affiche en haut de l'écran, comme un SMS. « Locale » veut dire que c'est **l'app elle-même** qui la prépare, sur le téléphone. Il n'y a pas de serveur qui l'envoie (ça, ce serait une notification « push », hors périmètre).

**Programmer une notification**
Dire au téléphone : « affiche ce message le 1er novembre à 9 h 00 ». C'est comme régler un réveil. Une fois programmée, la notification part à l'heure prévue **même si Orbit est fermée** : c'est le système du téléphone qui s'en charge, pas l'app.

**Déclencheur (trigger)**
Ce qui décide du moment où la notification part. Ici, une **date** précise. D'autres déclencheurs existent (« toutes les heures », « tous les lundis »), on ne s'en sert pas.

**Permission**
Le téléphone ne laisse pas une app afficher des notifications sans ton accord. L'app doit **demander**, et le système affiche sa propre fenêtre (« Orbit souhaite vous envoyer des notifications »). Point important : **le système ne laisse poser la question qu'une fois.** Si tu refuses, l'app ne peut plus redemander ; il faut aller dans les Réglages du téléphone.

**« Expliquer avant de demander »**
Puisqu'on n'a qu'une chance, Orbit affiche d'abord **sa propre feuille** qui explique l'intérêt des rappels. Si tu touches « Plus tard », la fenêtre système n'est pas montrée : la chance reste intacte pour plus tard.

**Canal de notification (Android)**
Sur Android, chaque notification appartient à un **canal**, une catégorie que l'utilisateur voit dans les réglages de l'app et peut couper séparément. Orbit en a un : « Rappels de prélèvement ». Android 13 et plus n'affiche même pas la fenêtre de permission tant qu'aucun canal n'existe.

**Build de développement**
Jusqu'ici, tu ouvrais Orbit dans **Expo Go**, une app toute faite qui contient déjà beaucoup de modules. Pour les fonctions du téléphone comme les notifications, on fabrique **notre propre app** Orbit, installée sur le simulateur ou le téléphone : c'est le build de développement. Il se comporte comme Expo Go (rechargement du code à chaud), mais avec nos modules natifs. La commande est `npx expo run:ios` ou `npx expo run:android`.

**Module natif et plugin de configuration**
Un module natif est du code écrit pour iOS (Swift) ou Android (Kotlin), que notre JavaScript appelle. `expo-notifications` en est un. Son **plugin**, déclaré dans `app.json`, règle automatiquement les fichiers iOS et Android au moment du build : on ne touche jamais aux dossiers `ios/` et `android/` à la main.

**File d'attente (queue)**
Une suite de tâches qui passent **l'une après l'autre**, comme des clients à une caisse. On s'en sert pour que deux reprogrammations rapprochées ne se mélangent pas.

---

## 2. Ce que l'on voit à l'écran

**La feuille « Ne rate plus aucun prélèvement »** monte du bas de l'écran : une cloche sur un rond vert clair, le titre, puis « Orbit te prévient 3 jours avant et la veille de chaque prélèvement : jamais de surprise sur ton compte, et le temps de résilier ce que tu n'utilises plus. », un bouton « Activer les rappels » et « Plus tard ».

Elle apparaît :

1. **Après l'ajout de ton premier abonnement** (la liste était vide), 1,6 seconde après la fermeture du formulaire, le temps de lire le toast.
2. **À l'ouverture de l'app, 7 jours après un « Plus tard »**, une seule fois.
3. **Depuis le profil**, quand tu touches l'interrupteur des rappels sans avoir donné la permission. Là, autant de fois que tu veux.

Si les notifications sont **coupées dans les réglages** du téléphone, la feuille affiche en plus « Les notifications sont coupées dans les réglages. » et son bouton devient « Ouvrir les réglages ».

**Le bloc Rappels du profil** n'est plus grisé :

- L'interrupteur « Rappels avant prélèvement » s'allume et s'éteint.
- Les trois cases « 3 jours avant », « La veille », « Le jour même » se cochent quand l'interrupteur est allumé, et restent grisées sinon.
- Si les notifications sont coupées dans le téléphone, une bulle grise « Les notifications sont coupées dans les réglages. » s'affiche sous l'interrupteur.

**La fiche détail**, ligne « Rappels » : « 3 jours avant, la veille » (les moments cochés), « Désactivés », ou « Aucun pendant la pause ».

**Les notifications** elles-mêmes :

| Moment | Titre | Texte |
| --- | --- | --- |
| 3 jours avant | « Netflix revient dans 3 jours » | « 13,49 € prévus jeudi. Tu l'utilises toujours ? » |
| La veille | « Netflix, c'est demain » | « 13,49 € partent demain. Encore temps de le mettre en pause. » |
| Le jour même | « Netflix passe aujourd'hui » | « 13,49 € quittent ton compte aujourd'hui. » |
| Fin d'essai | « Ton essai Disney+ se termine dans 3 jours » (puis « … demain », « … aujourd'hui ») | « Ensuite, 89,90 € par an. Résilie avant si tu ne le gardes pas. » |
| Plusieurs le même jour | « 2 prélèvements demain » | « Netflix et Spotify, 24,61 € au total. » |

« jeudi » est le jour de la semaine du prélèvement. Ces textes sont ceux de l'étape 16b, qui a remplacé les premiers (voir `docs/16b-retouches.md`).

Toucher une notification ouvre la fiche de l'abonnement ; une notification qui en regroupe plusieurs ouvre l'accueil.

---

## 3. Ce qui a été fait

Le travail est découpé en quatre fichiers neufs, chacun avec un rôle :

| Fichier | Rôle |
| --- | --- |
| `src/lib/reminders.ts` | **Calcule** : quelles notifications, quand, avec quels textes. Aucun lien avec le téléphone, donc testable. |
| `src/lib/notifications.ts` | **Parle au téléphone** : canal Android, permission, programmation. |
| `src/hooks/use-reminders.tsx` | **Relie tout** : garde les réglages, suit la permission, reprogramme au bon moment, affiche la feuille. |
| `src/components/reminder-sheet.tsx` | **Dessine** la feuille « Ne rate plus aucun prélèvement ». |

Pourquoi séparer « calculer » et « parler au téléphone » ? Parce que les tests automatiques tournent sur l'ordinateur, où il n'y a pas de système de notifications. Toute la logique (dates, regroupement, textes) est donc dans des fonctions pures qu'on teste sans téléphone ; `notifications.ts` ne fait que transmettre.

### 3.1 Installer le module et le déclarer : `orbit/package.json`, `orbit/app.json`

```bash
npx expo install expo-notifications
```

`npx expo install` choisit la version qui va avec le SDK 58 (ici `~58.1.9`).

Dans `app.json`, on ajoute le plugin à la liste `plugins` :

```json
      [
        "expo-notifications",
        {
          "enableRemoteNotifications": false
        }
      ]
```

- `[ "nom", { réglages } ]` : un plugin avec des réglages s'écrit comme une liste de deux éléments, son nom puis un objet.
- `enableRemoteNotifications: false` : on n'utilise **que** des notifications locales. Sans ce réglage, le plugin ajoute à l'app iOS le droit de recevoir des notifications push (« APNs »), qui demande un compte développeur Apple payant. Avec `false`, le build fonctionne avec un compte Apple gratuit.

Côté Android, la permission `POST_NOTIFICATIONS` (Android 13+) est déjà déclarée par la bibliothèque elle-même : rien à ajouter. Côté iOS, aucune phrase d'explication n'est exigée (contrairement à Face ID à l'étape 16).

### 3.2 Le calcul : `orbit/src/lib/reminders.ts` (nouveau)

**Les réglages.**

```ts
export type ReminderSettings = {
  enabled: boolean;
  threeDays: boolean;
  dayBefore: boolean;
  sameDay: boolean;
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { enabled: false, threeDays: true, dayBefore: true, sameDay: false };
```

- `type ReminderSettings = { … }` décrit la forme des réglages : l'interrupteur (`enabled`) et les trois cases. `boolean` veut dire « vrai ou faux ».
- Par défaut, « 3 jours avant » et « la veille » sont cochés (cahier des charges). L'interrupteur, lui, est **éteint** tant que tu n'as pas donné la permission.

**Les délais cochés, en nombre de jours.**

```ts
function offsets(settings: ReminderSettings): number[] {
  return [settings.threeDays && 3, settings.dayBefore && 1, settings.sameDay && 0].filter((offset) => offset !== false);
}
```

- `settings.threeDays && 3` : si la case est cochée, ça vaut `3` ; sinon ça vaut `false`. Le `&&` sert ici de « si… alors ».
- `.filter((offset) => offset !== false)` garde seulement les nombres. Avec les réglages par défaut, on obtient `[3, 1]`.

**Le cœur : `planNotifications`.**

```ts
export function planNotifications(subs: Sub[], settings: ReminderSettings, now: Date = new Date()): PlannedNotification[] {
  if (!settings.enabled) return [];
  // Clé : jour du prélèvement et délai (« 2026-11-12/1 » = la veille du 12 novembre).
  const byDay = new Map<string, { date: Date; offset: number; due: Date; items: { sub: Sub; trial: boolean }[] }>();

  for (const sub of subs) {
    if (sub.is_paused) continue;
    const due = nextBillingDate(sub, now);
    const trial = reminder(sub, now).trial;
    for (const offset of offsets(settings)) {
      const date = set(subDays(due, offset), { hours: REMINDER_HOUR, minutes: 0, seconds: 0, milliseconds: 0 });
      if (date <= now) continue;
      const key = `${format(due, 'yyyy-MM-dd')}/${offset}`;
      const group = byDay.get(key) ?? { date, offset, due, items: [] };
      group.items.push({ sub, trial });
      byDay.set(key, group);
    }
  }
```

Ligne par ligne :

- `now: Date = new Date()` : par défaut, « maintenant ». Les tests passent une date fixe pour avoir toujours le même résultat.
- `if (!settings.enabled) return [];` : rappels coupés, aucune notification.
- `new Map<string, …>()` : une **Map** est un classeur à onglets. Chaque onglet a une étiquette (la « clé », un texte) et un contenu. Ici, un onglet par notification à envoyer.
- `for (const sub of subs)` : on passe les abonnements un par un.
- `if (sub.is_paused) continue;` : `continue` veut dire « passe au suivant ». Un abonnement en pause n'envoie rien.
- `nextBillingDate(sub, now)` : la prochaine échéance, avec la règle déjà testée de l'étape 04 (dernier jour du mois compris). Seule **la prochaine** est programmée.
- `reminder(sub, now).trial` : vrai si c'est un essai gratuit en cours, pour choisir les bons textes.
- `subDays(due, offset)` (date-fns) recule de 3, 1 ou 0 jour ; `set(…, { hours: 9, minutes: 0, … })` place l'heure à 9 h 00 pile.
- `if (date <= now) continue;` : un rappel dont l'heure est passée est sauté.
- La clé, par exemple `2026-11-02/1`, combine **le jour du prélèvement** et **le délai**. Deux abonnements prélevés le 2 novembre ont la même clé pour « la veille » : ils tombent dans le même onglet, donc dans **une seule** notification. Mais « 3 jours avant » et « la veille » d'un même prélèvement ont des clés différentes : ce sont bien deux notifications.
- `byDay.get(key) ?? { … }` : on prend l'onglet s'il existe, sinon (`??`) on en crée un vide.

Puis on transforme les onglets en notifications :

```ts
  return [...byDay.values()]
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, MAX_SCHEDULED)
    .map(({ date, offset, due, items }) => {
      if (items.length === 1) {
        const { sub, trial } = items[0];
        return { date, ...singleTexts(sub, due, offset, trial), url: `/subscription/${sub.id}` };
      }
      const sorted = items.map(({ sub }) => sub).sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
      const cents = sorted.reduce((sum, sub) => sum + Math.round(sub.price * 100), 0);
      return {
        date,
        title: `${sorted.length} prélèvements ${WHEN[offset]}`,
        body: `${joinNames(sorted.map((sub) => sub.name))}, ${formatEuro(cents / 100)} au total.`,
        url: '/',
      };
    });
```

- `[...byDay.values()]` : les `...` vident le contenu du classeur dans une liste ordinaire.
- `.sort(…)` : de la plus proche à la plus lointaine.
- `.slice(0, MAX_SCHEDULED)` : on garde les 64 premières. **iOS refuse d'en garder plus de 64** programmées à la fois ; on garde donc les plus proches.
- Un seul abonnement : ses textes (voir plus bas) et l'adresse de sa fiche, `/subscription/<identifiant>`.
- Plusieurs : les noms par ordre alphabétique, la somme calculée **en centimes** (comme le total de l'accueil, pour éviter les erreurs d'arrondi), et l'adresse `/` (l'accueil).
- `url` sera rangée dans la notification : c'est elle qui dit quel écran ouvrir quand on la touche.

**Les textes d'un seul abonnement.**

```ts
function singleTexts(sub: Sub, due: Date, offset: number, trial: boolean): { title: string; body: string } {
  const price = formatEuro(sub.price);
  if (trial) {
    const unit = sub.billing_cycle === 'monthly' ? '/ mois' : '/ an';
    return {
      title: `Ton essai ${sub.name} se termine ${WHEN[offset]}`,
      body: `Ensuite ${price} ${unit}. Résilie avant le ${formatShortDate(due)} si tu ne veux pas continuer.`,
    };
  }
  const bodies: Record<number, string> = {
    3: `${price} le ${format(due, 'd MMMM', { locale: fr })}. Encore temps de résilier si tu ne l’utilises plus.`,
    1: `${price} seront prélevés demain.`,
    0: `${price} prélevés aujourd’hui.`,
  };
  return { title: `${sub.name} ${WHEN[offset]}`, body: bodies[offset] };
}
```

- Les accents graves `` ` `` entourent un **gabarit** : `${…}` y insère une valeur. `` `${sub.name} demain` `` donne « Netflix demain ».
- `WHEN[offset]` lit dans un petit tableau : `3` → « dans 3 jours », `1` → « demain », `0` → « aujourd'hui ».
- `Record<number, string>` : un objet dont les clés sont des nombres et les valeurs des textes. On choisit la phrase avec `bodies[offset]`.

**La ligne « Rappels » de la fiche.**

```ts
export function remindersLabel(settings: ReminderSettings, active: boolean, paused: boolean): string {
  if (paused) return 'Aucun pendant la pause';
  const moments = [settings.threeDays && '3 jours avant', settings.dayBefore && 'la veille', settings.sameDay && 'le jour même'].filter(
    (moment) => moment !== false,
  );
  if (!active || moments.length === 0) return 'Désactivés';
  const text = moments.join(', ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}
```

- `moments.join(', ')` colle les morceaux avec une virgule : « 3 jours avant, la veille ».
- La dernière ligne met la première lettre en majuscule : « la veille, le jour même » devient « La veille, le jour même ».

**Quand proposer la feuille d'elle-même.**

```ts
export function shouldOfferReminders(
  offers: ReminderOffers,
  moment: 'first-add' | 'open',
  permissionUndetermined: boolean,
  now: Date = new Date(),
): boolean {
  if (!permissionUndetermined) return false;
  if (moment === 'first-add') return offers.shown === 0;
  return offers.shown === 1 && offers.laterAt !== null && differenceInCalendarDays(now, parseISO(offers.laterAt)) >= 7;
}
```

- `offers.shown` compte combien de fois la feuille est apparue **d'elle-même** ; `offers.laterAt` garde la date du dernier « Plus tard ».
- `'first-add' | 'open'` : le `|` veut dire « ou ». Le moment est soit après le premier ajout, soit à l'ouverture.
- Si la fenêtre système a déjà été montrée (`permissionUndetermined` faux), on ne repropose jamais : soit tu as accepté, soit il faut passer par les réglages.
- Après le premier ajout : seulement si elle n'a jamais été proposée.
- À l'ouverture : seulement si elle a été proposée une fois et qu'au moins 7 jours ont passé depuis « Plus tard ». Ensuite `shown` vaut 2, et elle ne revient plus que depuis le profil.

### 3.3 Le lien avec le téléphone : `orbit/src/lib/notifications.ts` (nouveau)

**Afficher une notification même quand Orbit est ouverte.**

```ts
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
```

Par défaut, si une notification arrive pendant que l'app est au premier plan, elle n'est pas affichée. Ce réglage dit au téléphone de montrer la bannière (`shouldShowBanner`), de la garder dans le centre de notifications (`shouldShowList`) et de jouer le son, sans pastille rouge sur l'icône (`shouldSetBadge: false`). Il est écrit hors de toute fonction : il s'applique dès que le fichier est chargé.

**La permission, résumée en trois questions.**

```ts
function toPermission(response: Notifications.NotificationPermissionsStatus): NotificationPermission {
  return {
    granted: response.granted,
    undetermined: response.status === 'undetermined',
    blocked: !response.granted && !response.canAskAgain,
  };
}
```

Le téléphone renvoie une réponse détaillée ; on la ramène à ce dont l'app a besoin :

- `granted` : accordée ?
- `undetermined` : la fenêtre système n'a jamais été montrée ?
- `blocked` : refusée **et** `canAskAgain` faux, c'est-à-dire qu'on ne peut plus redemander. Il faut alors envoyer vers les Réglages. Le `!` veut dire « pas ».

**Le canal Android.**

```ts
export async function setUpNotifications(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Rappels de prélèvement',
    // AndroidImportance est bien exporté (re-export « export * »), mais eslint-plugin-import ne le voit pas.
    // eslint-disable-next-line import/namespace
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}
```

- `Platform.OS !== 'android'` : sur iPhone, il n'y a pas de canal, on s'arrête.
- `name` est le nom que tu verras dans les réglages Android d'Orbit.
- `importance: DEFAULT` : notification normale, avec son, sans s'imposer en plein écran.
- La ligne `eslint-disable-next-line` fait taire une fausse alerte de l'outil de vérification : la valeur existe bien (TypeScript la trouve), mais l'outil ne suit pas la façon dont la bibliothèque l'exporte.

**Programmer.**

```ts
let queue: Promise<void> = Promise.resolve();

export function scheduleNotifications(planned: PlannedNotification[]): Promise<void> {
  queue = queue
    .then(async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const notification of planned) {
        await Notifications.scheduleNotificationAsync({
          content: { title: notification.title, body: notification.body, data: { url: notification.url } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: notification.date, channelId: CHANNEL_ID },
        });
      }
    })
    // Un échec ne doit pas bloquer les reprogrammations suivantes : la prochaine ouverture réessaie.
    .catch(() => {});
  return queue;
}
```

- **Tout effacer, puis tout reprogrammer** : `cancelAllScheduledNotificationsAsync()` retire les anciennes notifications, puis on ajoute la liste calculée. C'est plus simple et plus sûr que de chercher lesquelles ont changé.
- `content` : le titre, le texte, et `data`, un paquet invisible pour toi où l'on range l'`url` de l'écran à ouvrir.
- `trigger` : le déclencheur. `type: …DATE` = « à cette date », `date` = le 1er novembre à 9 h 00, `channelId` = le canal Android.
- **La file d'attente** : `queue` est la dernière tâche en cours. `queue.then(…)` veut dire « quand elle est finie, fais ceci ». Si tu ajoutes un abonnement puis touches « Annuler » tout de suite, la deuxième reprogrammation attend que la première soit terminée au lieu de s'emmêler avec elle.
- `.catch(() => {})` : si une programmation échoue, on n'arrête pas la file ; la prochaine ouverture réessaiera.

### 3.4 Le chef d'orchestre : `orbit/src/hooks/use-reminders.tsx` (nouveau)

C'est un **fournisseur** (comme `ThemeProvider`, doc 08b) : il garde les réglages des rappels et les partage avec le profil, la fiche et le formulaire. Il est placé dans `src/app/(app)/_layout.tsx`, la partie de l'app réservée aux personnes connectées :

```tsx
    <ToastProvider>
      {/* Rappels (N1) : seulement une fois connecté ; la déconnexion les annule. */}
      <RemindersProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }}>
```

**Au démarrage : canal, réglages, permission.**

```tsx
  useEffect(() => {
    (async () => {
      await setUpNotifications();
      const [storedSettings, storedOffers, currentPermission] = await Promise.all([
        readJson(SETTINGS_KEY, DEFAULT_REMINDER_SETTINGS),
        readJson(OFFERS_KEY, DEFAULT_REMINDER_OFFERS),
        getNotificationPermission(),
      ]);
      setSettings(storedSettings);
      setOffers(storedOffers);
      setPermission(currentPermission);
      setIsLoaded(true);
      if (shouldOfferReminders(storedOffers, 'open', currentPermission.undetermined)) offer(storedOffers);
    })();
    // Déconnexion : cet écran disparaît, et les rappels du compte avec lui.
    return () => {
      scheduleNotifications([]);
    };
  }, [offer]);
```

- `(async () => { … })()` : une fonction qu'on crée et qu'on lance aussitôt, pour pouvoir utiliser `await` dans un effet.
- Le canal est créé **en premier** : sur Android 13+, sans canal, la fenêtre de permission ne s'afficherait pas.
- `Promise.all([…])` lance les trois lectures en même temps et attend qu'elles soient toutes finies.
- `readJson` lit un réglage gardé sur le téléphone (`AsyncStorage`, clés `orbit.reminders` et `orbit.reminders.offers`), ou renvoie la valeur par défaut.
- La dernière ligne de l'effet vérifie si c'est le moment de reproposer la feuille (7 jours après « Plus tard »).
- La fonction renvoyée par `return () => { … }` s'exécute quand le fournisseur disparaît, c'est-à-dire **à la déconnexion** : on efface toutes les notifications, pour qu'un autre compte connecté ensuite ne reçoive pas tes rappels.

**Reprogrammer au bon moment.**

```tsx
  const reschedule = useCallback(async () => {
    if (!isLoaded) return;
    if (!active) {
      await scheduleNotifications([]);
      return;
    }
    try {
      await scheduleNotifications(planNotifications(await fetchSubscriptions(), settings));
    } catch {
      // Liste injoignable (réseau) : les rappels déjà programmés restent en place.
    }
  }, [isLoaded, active, settings]);

  useEffect(() => {
    reschedule();
  }, [reschedule]);

  useEffect(() => onSubscriptionsChange(reschedule), [reschedule]);
```

- `active` vaut vrai quand l'interrupteur est allumé **et** la permission accordée. Sinon, on efface tout.
- Sinon : on recharge la liste depuis Supabase, on calcule, on programme.
- Si le réseau ne répond pas, `fetchSubscriptions` échoue : on laisse en place les rappels déjà programmés plutôt que de tout effacer.
- `useCallback(…, [isLoaded, active, settings])` recrée la fonction quand l'un de ces trois éléments change. Le premier effet la relance alors : **changer un réglage reprogramme tout de suite.**
- `onSubscriptionsChange(reschedule)` est la liste d'écouteurs de la doc 12 : elle prévient après **chaque ajout, modification, pause, reprise, suppression, et chaque « Annuler »**.

**Au retour dans l'app.**

```tsx
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      getNotificationPermission().then(setPermission);
      reschedule();
    });
    return () => subscription.remove();
  }, [reschedule]);
```

`AppState` dit si l'app est au premier plan (`'active'`) ou en arrière-plan. Quand tu reviens dans Orbit, on relit la permission (tu as peut-être coupé ou rallumé les notifications dans les Réglages) et on reprogramme. C'est utile parce que seule **la prochaine** échéance est programmée : en rouvrant l'app après un prélèvement, celui du mois suivant est programmé à son tour.

**Toucher une notification.**

```tsx
  useEffect(() => {
    function redirect(notification: Notifications.Notification) {
      const url = notification.request.content.data?.url;
      if (typeof url === 'string') {
        router.push(url as Href);
        Notifications.clearLastNotificationResponse();
      }
    }

    const response = Notifications.getLastNotificationResponse();
    if (response?.notification) redirect(response.notification);

    const subscription = Notifications.addNotificationResponseReceivedListener((event) => redirect(event.notification));
    return () => subscription.remove();
  }, []);
```

C'est le modèle donné par la documentation Expo pour Expo Router.

- `data?.url` : on relit l'adresse rangée dans la notification. Le `?.` évite une erreur si `data` est vide.
- `router.push(url as Href)` ouvre l'écran. `as Href` dit à TypeScript « fais-moi confiance, c'est une adresse de l'app ».
- `getLastNotificationResponse()` couvre le cas où **l'app était fermée** : c'est le toucher de la notification qui l'a ouverte, et on veut quand même arriver sur la bonne fiche.
- `addNotificationResponseReceivedListener` couvre le cas où l'app était déjà ouverte ou en arrière-plan.
- `clearLastNotificationResponse()` oublie le toucher une fois traité, pour ne pas rouvrir la fiche au prochain démarrage.

**L'interrupteur et la feuille.**

```tsx
  function toggleEnabled() {
    if (active) saveSettings({ ...settings, enabled: false });
    else if (permission.granted) saveSettings({ ...settings, enabled: true });
    else setSheetVisible(true);
  }
```

Trois cas : allumé → on éteint ; éteint avec permission → on allume ; pas de permission → on montre la feuille d'explication. `{ ...settings, enabled: false }` copie les réglages en changeant seulement `enabled`.

```tsx
  async function accept() {
    setSheetVisible(false);
    if (permission.blocked) {
      Linking.openSettings();
      return;
    }
    const next = await requestNotificationPermission();
    setPermission(next);
    if (next.granted) saveSettings({ ...settings, enabled: true });
  }

  function later() {
    setSheetVisible(false);
    saveOffers({ ...offers, laterAt: new Date().toISOString() });
  }
```

- « Activer les rappels » : c'est **seulement ici** que la fenêtre système s'affiche (`requestNotificationPermission`). Si tu acceptes, les rappels s'allument.
- « Ouvrir les réglages » (`permission.blocked`) : `Linking.openSettings()` (React Native) ouvre la page d'Orbit dans les Réglages du téléphone.
- « Plus tard » : on ferme et on note la date, pour reproposer 7 jours après. La fenêtre système n'a pas été montrée.

**Après le premier ajout.** Dans le formulaire (`src/app/(app)/subscription-form.tsx`), juste après le toast d'ajout :

```tsx
        if (subscriptions.length === 0) offerAfterFirstAdd();
```

`subscriptions` est la liste **avant** l'ajout : si elle était vide, c'est le premier abonnement. Le fournisseur attend ensuite `motion.reminderOffer` (1 600 ms, valeur de la maquette rangée dans `theme.ts`) avant d'ouvrir la feuille, le temps que le formulaire se ferme.

### 3.5 La feuille : `orbit/src/components/reminder-sheet.tsx` (nouveau)

Une `Modal` qui glisse du bas (`animationType="slide"`), un fond assombri qu'on peut toucher pour fermer (= « Plus tard »), puis le contenu de la maquette. La cloche est dessinée en SVG avec les tracés de la maquette :

```tsx
            <Svg viewBox="0 0 24 24" width={48} height={48}>
              <Path
                d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5v3.6c0 .7-.25 1.38-.7 1.92L3.6 16.1c-.5.6-.07 1.5.7 1.5h15.4c.77 0 1.2-.9.7-1.5l-1.2-1.58a3 3 0 0 1-.7-1.92V9A6.5 6.5 0 0 0 12 2.5Z"
                fill={colors.limeInk}
              />
              <Path d="M9.4 19.3a2.6 2.6 0 0 0 5.2 0Z" fill={colors.limeInk} />
              <Circle cx={18.3} cy={5.4} r={3.4} strokeWidth={1.6} fill={tagColors.coral.color} stroke={colors.lime} />
            </Svg>
```

- `viewBox="0 0 24 24"` : le dessin est prévu sur une grille de 24 × 24, agrandie à 48 points.
- `Path d="…"` : la forme de la cloche, écrite comme une suite d'ordres de crayon (« va ici, trace une courbe jusque-là »). Copiée de la maquette.
- Le petit rond corail en haut à droite fait penser à une notification qui arrive.
- Les couleurs viennent du thème (`colors.limeInk`, `tagColors.coral`) : la feuille suit le mode clair ou sombre.

Le bouton change selon la situation :

```tsx
            <Button label={blocked ? 'Ouvrir les réglages' : 'Activer les rappels'} onPress={onAccept} />
```

`condition ? A : B` veut dire « si la condition est vraie, A, sinon B ».

### 3.6 Le profil : `orbit/src/app/(app)/(tabs)/profile.tsx`

L'interrupteur et les cases lisent maintenant le fournisseur :

```tsx
            <Pressable
              role="switch"
              aria-checked={reminders.active}
              onPress={reminders.toggleEnabled}
              style={({ pressed }) => [styles.switchRow, pressed && { backgroundColor: colors.pressed }]}>
              …
              <Switch value={reminders.active} onValueChange={reminders.toggleEnabled} aria-hidden />
            </Pressable>
```

- Toute la ligne est touchable, pas seulement le petit interrupteur : la cible est plus grande (64 points de haut).
- `role="switch"` et `aria-checked` : VoiceOver et TalkBack annoncent « Rappels avant prélèvement, interrupteur, activé ». Le `Switch` lui-même est caché aux lecteurs d'écran (`aria-hidden`) pour ne pas être annoncé deux fois.
- `value={reminders.active}` : l'interrupteur n'est allumé que si les rappels partent vraiment. Si tu coupes les notifications dans les Réglages, il s'éteint tout seul au retour dans l'app.

Chaque case :

```tsx
                  <Pressable
                    role="checkbox"
                    aria-checked={checked}
                    aria-disabled={!reminders.active}
                    disabled={!reminders.active}
                    onPress={() => reminders.toggleMoment(moment.key)}
```

Grisée et inactive (`disabled`) tant que les rappels sont éteints, comme dans la maquette.

### 3.7 La fiche détail : `orbit/src/app/(app)/subscription/[id].tsx`

```tsx
            <AppText style={styles.bold}>{remindersLabel(reminders.settings, reminders.active, sub.is_paused)}</AppText>
```

La ligne « Rappels » affiche les moments du profil, ou « Désactivés », ou « Aucun pendant la pause ».

---

## 4. Règles métier appliquées

| Règle (cahier des charges) | Exemple |
| --- | --- |
| Prochaine échéance moins chaque délai coché, à 9 h 00 | Netflix le 2 nov. → rappels le 30 oct. à 9 h et le 1er nov. à 9 h |
| Rappel dont l'heure est passée : sauté | Le 30 oct. à 10 h : il ne reste que « Netflix demain » |
| Plusieurs prélèvements le même jour : une notification | Netflix 13,49 € et Spotify 11,12 € le 2 nov. → « 2 prélèvements demain », « Netflix et Spotify, 24,61 € au total. » |
| Seule la prochaine échéance est programmée | Le prélèvement de décembre est programmé quand tu rouvres l'app après celui de novembre |
| Rien pour une pause | Salle de sport en pause → aucune notification ; fiche : « Aucun pendant la pause » |
| Essai : même moments, textes de fin d'essai | Disney+ jusqu'au 12 nov. → « Ton essai Disney+ se termine dans 3 jours » le 9 nov. |
| iOS : 64 au maximum, les plus proches | 40 abonnements × 2 rappels = 80 → les 64 premiers |
| Reprogrammé à l'ouverture et après chaque changement | Mettre Netflix en pause efface ses rappels aussitôt |
| Par défaut : 3 jours avant et la veille | Le jour même se coche dans le profil |
| « Plus tard » ne déclenche pas la fenêtre système | Reproposé une fois après le premier ajout, puis 7 jours après |

**Ce que fait la base, ce que fait l'app.** Rien n'a changé dans Supabase : aucune table, aucune colonne. Les réglages des rappels sont gardés **sur le téléphone** (`AsyncStorage`), comme le thème. Les dates des rappels sont **calculées** par l'app à partir de `start_date`, jamais stockées.

---

## 5. Les tests : `orbit/__tests__/reminders-test.ts` (nouveau)

12 tests (129 en tout) :

- `planNotifications` : 3 jours avant et la veille à 9 h avec les bons textes ; le jour même quand il est coché ; un rappel passé sauté ; le regroupement « 2 prélèvements demain » qui ouvre l'accueil ; rien pour une pause ni quand les rappels sont coupés ; les textes de fin d'essai ; la limite de 64, triée de la plus proche à la plus lointaine ;
- `remindersLabel` : « 3 jours avant, la veille », « La veille, le jour même », « Désactivés », « Aucun pendant la pause » ;
- `shouldOfferReminders` : une fois après le premier ajout, une fois 7 jours après « Plus tard » (pas 6), plus jamais ensuite, jamais après la fenêtre système.

---

## 6. Configuration à faire toi-même

Les notifications ne se testent pas bien dans Expo Go : il faut le **build de développement**. Il se fabrique sur ton Mac.

### 6.1 Sur le simulateur iPhone

1. Dans le terminal, va dans le dossier de l'app : `cd orbit`
2. Lance : `npx expo run:ios --port 8082`
3. La première fois, c'est long (5 à 15 minutes) : la commande crée le dossier `ios/`, installe les dépendances iOS, compile l'app, l'installe sur le simulateur et l'ouvre. Les fois suivantes, c'est plus rapide.
4. Une app **Orbit** apparaît sur l'écran d'accueil du simulateur, à côté d'Expo Go. C'est elle qu'on utilise désormais.

Le dossier `ios/` créé est ignoré par git (`.gitignore`) : il se régénère à chaque fois, ne le modifie pas.

### 6.2 Sur ton iPhone

1. Branche l'iPhone au Mac avec un câble et déverrouille-le. Accepte « Faire confiance à cet ordinateur ».
2. Sur l'iPhone : **Réglages > Confidentialité et sécurité > Mode développeur**, active-le, le téléphone redémarre.
3. Dans le terminal, dossier `orbit` : `npx expo run:ios --device --port 8082`, puis choisis ton iPhone dans la liste.
4. Si Xcode demande une **équipe de signature** (« Signing »), ouvre `ios/orbit.xcworkspace` dans Xcode, clique sur le projet **orbit** dans la colonne de gauche, onglet **Signing & Capabilities**, et choisis ton identifiant Apple dans **Team** (un compte Apple gratuit suffit grâce à `enableRemoteNotifications: false`). Relance la commande.
5. Au premier lancement, l'iPhone peut refuser d'ouvrir l'app : **Réglages > Général > VPN et gestion de l'appareil**, touche ton identifiant, puis « Faire confiance ».

### 6.3 Sur Android

1. Ouvre un émulateur depuis Android Studio (**Device Manager** > bouton lecture), ou branche un téléphone Android avec le **débogage USB** activé (Réglages > À propos > touche 7 fois « Numéro de build », puis Options pour les développeurs > Débogage USB).
2. Dossier `orbit` : `npx expo run:android --port 8082`.

### 6.4 Si `pod install` échoue avec « incompatible character encodings »

Le 25 novembre, le premier `npx expo run:ios` s'est arrêté à l'étape `pod install` (CocoaPods, l'outil qui installe les dépendances iOS) avec :

```
[!] Invalid `hermes-engine.podspec` file: incompatible character encodings: BINARY (ASCII-8BIT) and UTF-8.
```

La cause est le **chemin du projet**, qui contient un accent : `…/Développement Mobile/Orbit`. CocoaPods lit ce chemin comme des octets bruts et ne sait pas le mélanger à du texte accentué. Régler la langue du terminal (`LANG=en_US.UTF-8`) ne suffit pas.

La solution : placer le projet dans un dossier **sans accent**, par exemple `~/Development/School projects/M2/Developpement Mobile/Orbit`, puis relancer la commande depuis `orbit/`. Le dépôt git suit le dossier, rien n'est perdu. Ferme VS Code avant de renommer, puis rouvre le dossier.

---

## 7. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (129 tests).

### 7.1 Les manipulations à faire

1. **La feuille au premier ajout.** Profil > « Vider la liste » (si tu as des abonnements), puis ajoute un abonnement. Après le toast, la feuille « Ne rate plus aucun prélèvement » monte. Touche « Plus tard » : la fenêtre système ne doit **pas** apparaître.
2. **Activer depuis le profil.** Profil > touche « Rappels avant prélèvement » : la feuille revient. « Activer les rappels » : la fenêtre système apparaît ; accepte. L'interrupteur s'allume, les cases deviennent actives.
3. **La fiche.** Ouvre un abonnement : la ligne « Rappels » dit « 3 jours avant, la veille ». Coche « Le jour même » dans le profil et reviens : « 3 jours avant, la veille, le jour même ».
4. **Une notification qui arrive.** Ajoute un abonnement dont le **premier prélèvement est après-demain**, ferme l'app (retour à l'écran d'accueil du téléphone), et attends **9 h 00 le lendemain** : « Netflix demain » doit arriver. C'est le critère « Terminé quand » de la roadmap : il demande une vraie attente, il n'y a pas de raccourci fiable.
5. **Toucher la notification** : la fiche de l'abonnement s'ouvre. Avec deux abonnements le même jour : « 2 prélèvements demain », et le toucher ouvre l'accueil.
6. **Refuser.** Sur un autre appareil, ou après avoir supprimé et réinstallé l'app, refuse la fenêtre système : le profil affiche « Les notifications sont coupées dans les réglages. », et la feuille propose « Ouvrir les réglages », qui ouvre la page d'Orbit dans les Réglages.
7. **Android** : dans les réglages Android de l'app Orbit > Notifications, le canal « Rappels de prélèvement » apparaît.

### Résultats

| Test | Résultat |
| --- | --- |
| `tsc`, lint, 129 tests | Passent |
| Build de développement iOS sur le simulateur (25 nov.) | Échec de `pod install`, à cause de l'accent du chemin (voir 6.4) ; réussi une fois le projet déplacé dans un dossier sans accent |
| Manipulations 1 à 3 sur iPhone 13 et simulateur iOS (26 nov.) | Réussies : la feuille « Ne rate plus aucun prélèvement », « Plus tard » qui n'ouvre pas la fenêtre système, l'activation dans le profil, la ligne « Rappels » de la fiche |
| Manipulation 4 sur iPhone 13 et simulateur iOS (26 nov.) | Réussie : la notification est arrivée à 9 h 00 |
| Manipulation 5 sur iPhone 13 et simulateur iOS (26 nov.) | Toucher la notification ouvre la fiche de l'abonnement |
| Notification groupée sur iPhone 13, simulateur iPhone 18 Pro (iOS 27) et émulateur Android Medium_Phone (API 37) (27 nov.) | Réussie : « 2 prélèvements demain », « Disney+ et Navigo, 94,79 € au total. » ; la toucher ouvre l'accueil. Heure avancée à la main dans `reminders.ts` pour ne pas attendre 9 h, puis fichier remis comme dans le dernier commit (`git checkout`) |
| Reprogrammation après une reprise et après une suppression (27 nov.) | Réussie : Navigo, repris après une pause, est dans la notification ; un abonnement de test du 28 nov. supprimé avant l'heure n'y est pas |
| Manipulation 6 sur iPhone 13 (27 nov.) : notifications coupées dans les Réglages | Réussie : bulle « Les notifications sont coupées dans les réglages. », « Ouvrir les réglages » ouvre la page d'Orbit, l'interrupteur se rallume au retour |
| Manipulation 6 sur le simulateur iOS 27 (27 nov.), app réinstallée, fenêtre système refusée | Réussie : interrupteur éteint, bulle affichée. « Ouvrir les réglages » ouvre l'accueil des Réglages et non la page d'Orbit : propre au simulateur, voir `docs/17b-corrections-appareil.md` |
| Manipulations 2, 3, 5 et 7 sur l'émulateur Android (27 nov.) | Réussies : fenêtre d'autorisation acceptée, canal « Rappels de prélèvement » dans les réglages de l'app, ligne « Rappels » de la fiche dans sa carte |
| Heure sur Android (27 nov.) | La notification de 11 h 05 n'est pas arrivée (l'app n'avait sans doute pas encore reprogrammé après le changement d'heure) ; celle de 11 h 10 est arrivée avec quelques secondes de retard (réveil « exact quand c'est possible », voir partie 8) |
| « Plus tard », puis 7 jours après | Couvert par les tests automatiques (`shouldOfferReminders`), pas attendu sur un téléphone |

---

## 8. Ce qui reste à surveiller

- **Seule la prochaine échéance est programmée** (cahier des charges). Si tu n'ouvres pas Orbit pendant plus d'un mois, les rappels du mois suivant ne partent pas.
- **Heure sur Android** : la bibliothèque utilise par défaut un réveil « exact quand c'est possible ». Certains téléphones Android qui économisent la batterie peuvent décaler la notification de quelques minutes. Garantir l'heure exacte demanderait la permission `SCHEDULE_EXACT_ALARM`, que le cahier des charges ne prévoit pas.
- **Textes des essais et des regroupements** : depuis l'étape 16b, le cahier des charges donne tous les textes (« se termine demain », « 2 prélèvements dans 3 jours »…).
- **Deux rappels le même matin** : si Netflix est dans 3 jours et Spotify demain, tu reçois deux notifications à 9 h (une par prélèvement), pas une seule.
- **Après « Ouvrir les réglages »** : si les rappels étaient allumés avant que tu coupes les notifications, l'interrupteur se rallume tout seul au retour dans Orbit (vérifié le 27 nov.). Si tu n'avais jamais accepté, il reste éteint ; il faut le toucher une fois en revenant.
- **« Ouvrir les réglages » sur le simulateur iOS 27** : ouvre l'accueil des Réglages, pas la page d'Orbit. Sur un vrai iPhone, c'est la bonne page. Voir `docs/17b-corrections-appareil.md`.
- **Écran 4 de la présentation** : la feuille y sera aussi, à l'étape 20.
- **Animation de la cloche** (balancement de la maquette) : pas faite, elle relève des animations de l'étape 20.

---

## 9. Pour l'expliquer à l'oral

« Les rappels sont des **notifications locales** : c'est l'app qui les programme sur le téléphone, sans serveur. Une fois programmées, le système les affiche à l'heure dite, même app fermée.

Le travail est coupé en deux. Une **fonction pure**, `planNotifications`, calcule la liste : pour chaque abonnement actif, sa prochaine échéance moins 3 jours, 1 jour ou 0 selon les cases cochées, à 9 h ; elle saute les rappels passés, regroupe les prélèvements du même jour en une notification, et garde les 64 plus proches parce qu'iOS n'en accepte pas plus. Elle est couverte par 12 tests. Ensuite, un petit module efface tout et reprogramme la liste avec `expo-notifications`, dans une file d'attente pour que deux reprogrammations ne se mélangent pas.

Comme rien n'est stocké, on **reprogramme** à chaque ouverture et après chaque modification : on réutilise la liste d'écouteurs qui recharge déjà les écrans.

Pour la permission, on **explique avant de demander** : le système ne pose la question qu'une fois, donc Orbit montre d'abord sa feuille. « Plus tard » ne consomme pas cette chance. Si la permission est refusée, le bouton mène aux Réglages. Chaque notification garde l'adresse de l'écran à ouvrir, et un écouteur nous y emmène quand on la touche, même si l'app était fermée. »

---

## Pour aller plus loin

- `expo-notifications` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
- Builds de développement : https://docs.expo.dev/develop/development-builds/introduction/
- `Linking.openSettings` : https://reactnative.dev/docs/linking
- `AppState` : https://reactnative.dev/docs/appstate
- date-fns : JSDoc de `subDays` et `set` dans `orbit/node_modules/date-fns/`
