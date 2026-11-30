# Étape 18 — L'état hors-ligne

## En une phrase

Quand le téléphone n'a pas de réseau, l'Accueil, les Statistiques et la fiche détail affichent **« Pas de connexion »** au lieu de l'erreur serveur. Les données déjà à l'écran restent visibles sous un bandeau. Tout se recharge seul quand le réseau revient.

Ce n'est pas dans le cahier des charges d'origine, qui prévoyait un seul message d'erreur pour tous les cas. C'est la checklist du projet final qui demande un état hors-ligne distinct (« 5 états des écrans de données »). Les textes ont été validés le 27 novembre et ajoutés au cahier des charges, dans « Les états des écrans de données » et « Messages de confirmation (toasts) ».

Ce que l'app **ne fait pas** : garder des données sur le téléphone pour les relire hors ligne, ou enregistrer une modification pour l'envoyer plus tard. Ce « mode hors connexion » reste hors périmètre.

---

## 1. Les notions à connaître

Déjà vus : `async` / `await` / `try` / `catch` (guide 1.9), state (guide 2.4), effet (guide 2.6), hook (guide 2.7), contexte (guide 2.8), session et jeton (doc 03, doc 17), toast (doc 12), `useFocusEffect` (doc 06), fonction pure et test unitaire (doc 04).

**Être branché, et avoir internet**
Ce sont deux questions différentes. **Branché** : le téléphone est relié à un réseau (un Wi-Fi, les données mobiles). **Internet** : ce réseau mène bien jusqu'à internet. Un Wi-Fi d'hôtel où il faut d'abord accepter des conditions te branche, mais sans internet.

Analogie : un téléphone fixe peut être bien relié à la prise murale (branché) sans qu'on entende de tonalité (pas d'internet).

**L'état du réseau**
`expo-network` donne au code un petit objet qui décrit le réseau, par exemple :

```ts
{ type: 'WIFI', isConnected: true, isInternetReachable: true }
```

- `type` : la sorte de réseau (`WIFI`, `CELLULAR` pour les données mobiles, `NONE` pour aucun).
- `isConnected` : branché ou non.
- `isInternetReachable` : internet répond ou non. Sur Android, le système l'a vérifié. Sur iPhone, d'après la documentation, c'est toujours la même valeur que `isConnected`.

**Écouteur (listener)**
Un morceau de code qu'on confie au système en disant : « préviens-moi quand ça change ». Analogie : s'inscrire pour recevoir un SMS quand un colis arrive, au lieu d'aller voir la boîte aux lettres toutes les cinq minutes. `addNetworkStateListener()` installe un tel écouteur : chaque changement du réseau met à jour l'écran.

**Nouvelle tentative automatique (retry)**
Quand une **lecture** échoue faute de réseau, `supabase-js` réessaie tout seul : 3 nouvelles tentatives, après 1 s, 2 s, puis 4 s. Sans réseau, il faut donc environ 7 secondes avant d'apprendre l'échec. Les **écritures** (ajout, modification, suppression) ne sont pas réessayées, et échouent tout de suite. On l'a lu dans le code installé, `orbit/node_modules/@supabase/postgrest-js/dist/index.cjs`.

**`useRef` : une mémoire qui ne redessine pas**
`useState` garde une valeur, et redessine l'écran quand elle change. `useRef` garde aussi une valeur, mais sans rien redessiner. On s'en sert pour se souvenir de « l'état d'avant » : l'écran n'a pas besoin de le montrer.

Analogie : `useState`, c'est le tableau d'affichage, que tout le monde regarde. `useRef`, c'est un post-it dans ta poche.

**Annonce aux lecteurs d'écran**
VoiceOver (iPhone) et TalkBack (Android) lisent l'écran à voix haute. `role="alert"` leur dit qu'un bloc contient un message important. D'après la doc React Native, ce rôle ne fait pourtant **pas** lire le message dès qu'il apparaît (`aria-live`, qui le ferait, n'existe que sur Android). On ajoute donc `AccessibilityInfo.announceForAccessibility(texte)`, qui fait lire une phrase tout de suite. Les toasts le font déjà depuis l'étape 12.

---

## 2. Les modules comparés, et le choix

La documentation Expo SDK 58 propose deux modules. Tous deux marchent sur iOS et Android, et sont inclus dans Expo Go.

| | `expo-network` | `@react-native-community/netinfo` |
| --- | --- | --- |
| Qui le maintient | L'équipe Expo, version `~58.0.6`, comme le SDK | Des bénévoles, version `12.0.1` |
| Ce qu'on en utilise | `getNetworkStateAsync()`, `addNetworkStateListener()` | `useNetInfo()`, `NetInfo.fetch()`, `NetInfo.addEventListener()` |
| « Internet répond ? » | Le système (Android) ; même valeur que « branché ? » (iOS) | Le système, ou bien ses propres appels à une adresse Google, toutes les 5 à 60 s |
| En plus | Adresse IP, mode avion (Android) | Qualité de la connexion, nom du Wi-Fi (demande la localisation) |
| Réglages | Permissions Android ajoutées d'office | Aucun |

**Choix : `expo-network`.** Il répond exactement au besoin : savoir si on est hors-ligne, et être prévenu au retour du réseau. Il vient d'Expo et suit ses versions. Les options de NetInfo ne nous servent pas. L'appel à Google enverrait des requêtes vers un service tiers. Le nom du Wi-Fi exigerait une permission de localisation sans rapport avec Orbit.

La limite iOS n'est pas gênante. Si l'iPhone est branché mais qu'internet ne répond pas, la requête vers Supabase échoue : Orbit affiche l'erreur serveur, avec « Réessayer ». Personne ne reste bloqué.

---

## 3. Ce que l'on voit à l'écran

**Sans réseau, avant tout chargement** (Accueil, Statistiques, fiche) : à la place des données, centrés :

> (icône de Wi-Fi barré)
> **Pas de connexion**
> Vérifie ton Wi-Fi ou tes données mobiles. Orbit se met à jour dès que le réseau revient.
> [Réessayer]

**Avec réseau, mais le serveur ne répond pas** :

> **Impossible de charger tes abonnements.**
> Le serveur ne répond pas. Réessaie dans un instant.
> [Réessayer]

**Le réseau coupe alors que des données sont affichées** : elles restent là. Un bandeau orangé apparaît sous le titre :

> (icône de Wi-Fi barré) **Pas de connexion**
> Tu vois tes dernières données chargées.

**Le réseau revient** : l'écran se recharge seul, le bandeau disparaît.

**Une action échoue sans réseau** (ajout, modification, pause, reprise, suppression, « Annuler », « Charger les exemples », « Vider la liste », budget du profil) : l'écran ne change pas, et un toast s'affiche :

> **Pas de connexion**
> Rien n'a été enregistré, réessaie une fois connecté. [Réessayer]

Avec réseau, l'échec garde le toast du cahier des charges, « Ça n'a pas marché, réessaie. ». Le formulaire reste ouvert avec tout ce que tu as tapé.

**L'app est ouverte sans réseau** et la session ne peut pas être vérifiée (voir 4.7) : l'écran « Pas de connexion » s'affiche au lieu de Connexion, puis l'app reprend au retour du réseau.

---

## 4. Ce qui a été fait

| Fichier | Rôle |
| --- | --- |
| `orbit/package.json` | ajout de `expo-network` (`~58.0.6`) |
| `orbit/src/lib/network.ts` (nouveau) | les deux fonctions pures : `isOffline` et `loadView` |
| `orbit/src/hooks/use-network.ts` (nouveau) | `checkOffline` (une question au téléphone) et `useOnReconnect` (prévenir au retour du réseau) |
| `orbit/src/hooks/use-subscriptions.ts` | ne lit pas sans réseau ; renvoie `view` et `offlineBanner` au lieu de `isLoading` et `error` ; recharge au retour du réseau |
| `orbit/src/components/load-failure.tsx` (nouveau) | `LoadFailure` (« Pas de connexion » ou erreur serveur) et `OfflineBanner` |
| `orbit/src/app/(app)/(tabs)/index.tsx` | Accueil : utilise `view`, `LoadFailure`, `OfflineBanner` |
| `orbit/src/app/(app)/(tabs)/statistics.tsx` | Statistiques : idem |
| `orbit/src/app/(app)/subscription/[id].tsx` | fiche détail : idem, avec son propre chargement |
| `orbit/src/lib/toast-messages.ts` | `OFFLINE_MESSAGE` et `failureMessage` |
| `orbit/src/hooks/use-subscription-actions.ts` | le toast d'échec dépend du réseau |
| `orbit/src/app/(app)/subscription-form.tsx` | échec d'enregistrement : toast au lieu du texte rouge, formulaire gardé |
| `orbit/src/components/toast.tsx` | `errorsOnly` sur `ToastHost`, pour le formulaire |
| `orbit/src/app/(app)/(tabs)/profile.tsx` | le budget utilise le même toast d'échec |
| `orbit/src/hooks/use-session.tsx` | ne renvoie pas sur Connexion quand l'app s'ouvre sans réseau |
| `orbit/src/app/_layout.tsx` | affiche « Pas de connexion » pendant cette attente |
| `orbit/src/constants/theme.ts` | deux tailles d'icône : `size.stateIcon` (56) et `size.bannerIcon` (18) |
| `orbit/app.json` | retrait de `"output": "server"` dans `web`, qui faisait échouer le build Release (voir 8.2) |
| `orbit/__tests__/network-test.ts` (nouveau) | 11 tests |

### 4.1 Les fonctions pures : `orbit/src/lib/network.ts`

C'est le cœur de l'étape : la décision « qu'est-ce que l'écran montre ? ». Elle est dans une fonction pure (même entrée, même sortie, sans rien toucher autour), donc facile à tester.

```ts
export function isOffline(state: NetworkState): boolean {
  return state.isConnected === false || state.isInternetReachable === false;
}
```

- `state: NetworkState` : l'objet décrit en 1, donné par `expo-network`.
- `=== false` : « vaut exactement `false` ». C'est voulu. Sur un téléphone où le système ne sait pas encore répondre, l'état peut arriver sans ces champs : `isConnected` n'existe pas (`undefined`). `undefined === false` est faux, donc on **n'est pas** considéré hors-ligne : on tente la requête, plutôt que d'afficher « Pas de connexion » à tort.
- `||` : « ou ». Hors-ligne si pas branché, **ou** si internet ne répond pas.

```ts
export function loadView({ loaded, failed, offline }: LoadStatus): { view: LoadView; banner: boolean } {
  if (loaded) return { view: 'content', banner: offline };
  if (offline) return { view: 'offline', banner: false };
  if (failed) return { view: 'error', banner: false };
  return { view: 'loading', banner: false };
}
```

- Elle reçoit trois oui/non : les données ont-elles été chargées au moins une fois (`loaded`) ? Le dernier chargement a-t-il échoué (`failed`) ? Est-on hors-ligne (`offline`) ?
- Les accolades dans `({ loaded, failed, offline })` « déballent » l'objet reçu (guide 1.7).
- Elle renvoie deux informations : quoi afficher (`view`, l'un des quatre mots `'loading'`, `'content'`, `'offline'`, `'error'`) et s'il faut le bandeau (`banner`).
- L'ordre des `if` compte, et c'est la règle de l'étape :
  1. **Des données sont déjà là** : on les garde, quoi qu'il arrive. Le bandeau n'apparaît que hors-ligne.
  2. **Pas de données, pas de réseau** : « Pas de connexion ». Même si un chargement est encore en cours : inutile d'attendre la fin des 7 secondes de nouvelles tentatives.
  3. **Pas de données, du réseau, mais un échec** : c'est le serveur. Erreur serveur.
  4. **Sinon** : on attend la réponse, squelettes de chargement.

Pourquoi on regarde le réseau **au moment d'afficher**, et pas au moment de l'échec : si l'échec arrive une fraction de seconde avant que le téléphone signale la coupure, l'écran montre d'abord l'erreur serveur, puis passe tout seul à « Pas de connexion » dès que le téléphone la signale.

### 4.2 Le réseau dans les hooks : `orbit/src/hooks/use-network.ts`

```ts
export async function checkOffline(): Promise<boolean> {
  return isOffline(await getNetworkStateAsync());
}
```

Une question ponctuelle au téléphone : « là, maintenant, est-on hors-ligne ? ». `await` attend sa réponse, qui arrive presque tout de suite. `Promise<boolean>` : la fonction répondra plus tard oui ou non.

```ts
export function useOnReconnect(onReconnect: () => void): boolean {
  const [offline, setOffline] = useState(false);
  const wasOffline = useRef(offline);

  useEffect(() => {
    const update = (state: NetworkState) => setOffline(isOffline(state));
    getNetworkStateAsync().then(update);
    const subscription = addNetworkStateListener(update);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!offline) return;
    const timer = setInterval(() => {
      checkOffline().then(setOffline);
    }, RECHECK_MS);
    return () => clearInterval(timer);
  }, [offline]);

  useEffect(() => {
    if (wasOffline.current && !offline) onReconnect();
    wasOffline.current = offline;
  }, [offline, onReconnect]);

  return offline;
}
```

Trois effets, chacun avec un rôle :

1. **L'écouteur.** À l'ouverture de l'écran (`[]`), on demande l'état une fois (`getNetworkStateAsync`), puis on installe l'écouteur (`addNetworkStateListener`). Les deux appellent `update`, qui range « hors-ligne : oui ou non » dans le state `offline`. `return () => subscription.remove()` retire l'écouteur quand l'écran disparaît.
2. **La question répétée.** Seulement quand `offline` est vrai : `setInterval` repose la question au téléphone toutes les 3 secondes (`RECHECK_MS = 3000`). Dès que la réponse est « en ligne », `offline` passe à faux, l'effet s'arrête et `clearInterval` arrête le minuteur. Pourquoi : sur le simulateur iOS, l'écouteur a bien signalé la coupure, mais pas le retour du réseau (test du 30 nov., voir 8). Une nouvelle question, elle, répond juste : `expo-network` crée alors un observateur neuf, alors que l'écouteur garde le même. Analogie : si la sonnette est en panne, on va regarder par la fenêtre de temps en temps, mais seulement quand on attend quelqu'un.
3. **Le retour du réseau.** `wasOffline` est le post-it où l'on note l'état précédent (`useRef`). `wasOffline.current && !offline` : « on était hors-ligne, et on ne l'est plus » (`!` veut dire « pas »). C'est le moment exact du retour du réseau : on appelle `onReconnect`, la fonction de rechargement de l'écran. Puis on met le post-it à jour.

Le hook renvoie aussi `offline`, pour que l'écran sache s'il faut le bandeau.

Au départ, ce hook utilisait `useNetworkState()`, le hook tout prêt d'`expo-network`. Il ne fait qu'écouter, sans question répétée : on l'a remplacé après le test 6 sur le simulateur.

### 4.3 Le chargement : `orbit/src/hooks/use-subscriptions.ts`

Ce hook charge les abonnements et les tags pour l'Accueil, les Statistiques et le formulaire.

```ts
const refresh = useCallback(async () => {
  try {
    const [nextSubscriptions, nextTags] = await Promise.all([fetchSubscriptions(), fetchTags()]);
    setSubscriptions(nextSubscriptions);
    setTags(nextTags);
    setLoaded(true);
    setFailed(false);
  } catch {
    setFailed(true);
  }
}, []);
```

- `Promise.all` lance les deux lectures ensemble et attend les deux réponses.
- `setLoaded(true)` : on retient qu'on a eu des données au moins une fois. C'est ce qui permet de les garder à l'écran si un rechargement échoue plus tard.
- En cas d'échec, on **ne vide pas** `subscriptions` : les anciennes données restent.
- La fonction ne vérifie pas le réseau elle-même. Sans réseau, la lecture part quand même et `supabase-js` réessaie pendant environ 7 secondes. Mais l'écran n'attend pas : `loadView` affiche « Pas de connexion » dès que `useOnReconnect` sait qu'il n'y a pas de réseau.

Pourquoi pas de vérification ici ? La première version demandait au téléphone, avant chaque lecture : « hors-ligne ? ». Au test du 30 nov. sur le simulateur, au moment où le Wi-Fi revenait, `useOnReconnect` a reçu « en ligne » et lancé le rechargement. Une fraction de seconde plus tard, la vérification du rechargement a reçu « hors-ligne » : le réseau n'était pas encore stable (le terminal affichait `No network route`). Le rechargement a donc noté un échec. Avec « échec » et « en ligne », `loadView` a affiché l'erreur serveur pendant une seconde. Deux avis sur le réseau peuvent se contredire : il n'en reste qu'un, celui de `useOnReconnect`. Et si la première lecture tombe pendant que le réseau se stabilise, `supabase-js` réessaie après 1 seconde, sans rien afficher entre-temps.

```ts
const offline = useOnReconnect(refresh);
const { view, banner } = loadView({ loaded, failed, offline });

return { subscriptions, tags, view, offlineBanner: banner, refresh };
```

- `useOnReconnect(refresh)` : au retour du réseau, `refresh` est appelé tout seul.
- `loadView(…)` : la décision de 4.1.
- `offlineBanner: banner` : on renvoie `banner` sous un nom plus parlant pour les écrans.

Avant cette étape, le hook renvoyait `isLoading` et `error` (le texte de l'erreur). Les écrans choisissaient eux-mêmes. Maintenant, c'est `loadView` qui décide, au même endroit pour tous.

### 4.4 Les deux composants : `orbit/src/components/load-failure.tsx`

```tsx
export function LoadFailure({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  const { colors } = useTheme();
  const { title, message } = TEXTS[offline ? 'offline' : 'error'];
  useAnnounce(`${title} ${message}`);

  return (
    <View role="alert" style={styles.centered}>
      {offline ? <SymbolView name={WIFI_OFF} tintColor={colors.inkMuted} size={size.stateIcon} /> : null}
      <AppText variant="titleMd" style={styles.centeredText}>
        {title}
      </AppText>
      <AppText color={colors.inkMuted} style={styles.centeredText}>
        {message}
      </AppText>
      <Button label="Réessayer" onPress={onRetry} />
    </View>
  );
}
```

- Deux props (guide 2.3) : `offline` (quel texte montrer) et `onRetry` (que faire au toucher de « Réessayer »).
- `TEXTS[offline ? 'offline' : 'error']` : `? :` choisit entre deux valeurs (« si `offline`, alors `'offline'`, sinon `'error'` »). On prend ensuite le titre et le message rangés sous ce nom en haut du fichier.
- `useAnnounce(…)` : fait lire le titre et le message par VoiceOver et TalkBack dès l'apparition (voir 1).
- Le backtick `` ` `` et `${ }` : une phrase avec des trous remplis par des valeurs (guide 1.5).
- `{offline ? <SymbolView … /> : null}` : l'icône de Wi-Fi barré n'apparaît que pour « Pas de connexion ». `null` : rien à afficher. C'est ce qui distingue aussi les deux états à l'œil.
- `WIFI_OFF` : le nom de l'icône sur chaque système. `wifi.slash` vient des SF Symbols d'Apple, `wifi_off` des Material Symbols d'Android.
- Couleurs (`colors.inkMuted`) et tailles (`size.stateIcon`) viennent du thème, rien n'est écrit en dur.

```tsx
export function OfflineBanner() {
  const { colors } = useTheme();
  useAnnounce(`${BANNER.title}. ${BANNER.message}`);

  return (
    <View role="alert" style={[styles.banner, { backgroundColor: colors.warningSoft }]}>
      <SymbolView name={WIFI_OFF} tintColor={colors.warning} size={size.bannerIcon} />
      ...
```

- Le bandeau prend les couleurs d'alerte douce du thème (`warningSoft` pour le fond, `warning` pour le texte), les mêmes que les rappels « dans 2 ou 3 jours ». Ces deux couleurs ont été choisies pour être lisibles, en clair comme en sombre.
- `minHeight: size.touchMin` : au moins 44 points de haut, comme le reste de l'app.

```ts
function useAnnounce(text: string) {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(text);
  }, [text]);
}
```

Un petit hook maison : à l'apparition du composant (et si le texte change), il demande au lecteur d'écran de lire `text`.

### 4.5 Les trois écrans

**Accueil** (`index.tsx`) :

```tsx
const { subscriptions, tags, view, offlineBanner, refresh } = useSubscriptions();
...
{view === 'loading' ? (
  <View style={styles.padded}>
    {header}
    <HomeSkeleton />
  </View>
) : view === 'offline' || view === 'error' ? (
  <View style={styles.padded}>
    {header}
    <LoadFailure offline={view === 'offline'} onRetry={refresh} />
  </View>
) : (
  <FlatList ...
```

- `view === 'loading' ? A : B ? C : D` : une suite de choix. Chargement : les squelettes. Hors-ligne ou erreur : `LoadFailure`. Sinon : la liste.
- `offline={view === 'offline'}` : on passe `true` ou `false` selon le cas.

Dans l'en-tête de la liste, juste sous « Mes abonnements » :

```tsx
{offlineBanner ? <OfflineBanner /> : null}
```

**Statistiques** (`statistics.tsx`) : même principe. Le bandeau se place sous le titre et le choix Mois / Année.

**Fiche détail** (`subscription/[id].tsx`) : elle charge un seul abonnement, avec sa propre fonction `load`. On y a fait les mêmes changements que dans `useSubscriptions` : `failed` au lieu du texte de l'erreur, `useOnReconnect(load)`, et :

```ts
const { view, banner } = loadView({ loaded: subscription !== null, failed, offline });
```

`subscription !== null` (« n'est pas vide ») : la fiche a des données dès qu'un abonnement est chargé. Le bandeau se place sous la barre « Retour / Modifier ».

### 4.6 Les actions sans réseau

**Le texte** (`toast-messages.ts`) :

```ts
export const OFFLINE_MESSAGE = 'Pas de connexion · Rien n’a été enregistré, réessaie une fois connecté.';

export function failureMessage(offline: boolean): string {
  return offline ? OFFLINE_MESSAGE : ERROR_MESSAGE;
}
```

Le « · » coupe le toast en deux lignes, comme les autres (doc 12).

**Le toast** (`use-subscription-actions.ts`) : la fonction `failed`, déjà utilisée par la pause, la suppression, « Annuler », les exemples et « Vider la liste », demande maintenant au téléphone s'il a du réseau avant de choisir son texte :

```ts
const failed = useCallback(
  async (retry: () => void) => {
    const offline = await checkOffline();
    showToast({ message: failureMessage(offline), error: true, action: { label: 'Réessayer', onPress: retry } });
  },
  [showToast],
);
```

Ici, on ne bloque pas l'action à l'avance quand on sait qu'on est hors-ligne : une écriture n'est pas réessayée par `supabase-js` et échoue tout de suite. Le résultat est le même pour toi, et le code reste plus simple.

**Le formulaire** (`subscription-form.tsx`) : avant, un échec d'enregistrement s'affichait en petit texte rouge en bas du formulaire. Maintenant :

```ts
} catch {
  setSubmitting(false);
  failed(handleSubmit);
}
```

- `setSubmitting(false)` : le bouton redevient utilisable.
- `failed(handleSubmit)` : le toast, avec « Réessayer » qui relance l'enregistrement.
- Le formulaire reste ouvert, avec tout ce qui a été tapé.

Le formulaire s'ouvre en fenêtre **par-dessus** l'accueil. Le toast de l'accueil serait caché derrière. On ajoute donc un emplacement de toast dans le formulaire, juste au-dessus du bouton :

```tsx
<ToastHost bottom={space[3]} errorsOnly />
```

`errorsOnly` : celui-ci ne montre que les toasts d'erreur. Sans ça, le toast de réussite (« Netflix ajouté ») s'afficherait aussi dans le formulaire pendant qu'il se ferme, en double avec celui de l'accueil.

**Le budget du profil** (`profile.tsx`) : il appelle maintenant `failed(save)`, et profite du même texte.

### 4.7 Ne pas être déconnectée : `use-session.tsx` et `_layout.tsx`

On a lu le code d'authentification installé (`@supabase/auth-js`) pour répondre à la question « perdre le réseau me déconnecte-t-il ? ».

**L'app est ouverte et le réseau coupe** : non. Supabase renouvelle ton jeton toutes les heures environ. S'il n'y arrive pas faute de réseau, il classe l'échec comme « réessayable » et **garde la session**. Seul un vrai refus du serveur, avec un jeton déjà expiré, supprime la session. Rien à changer.

**L'app est fermée, puis ouverte sans réseau** : ça dépend.
- Si le jeton n'a pas encore expiré (moins d'une heure environ depuis son dernier renouvellement), Supabase donne la session tout de suite : l'Accueil s'ouvre, en état « Pas de connexion ».
- Si le jeton a expiré, Supabase doit le renouveler, et ne le peut pas. Il annonce alors **« pas de session »**, alors qu'elle est toujours gardée sur le téléphone. Sans correction, l'app affichait Connexion : on se croyait déconnectée.

La correction, dans `SessionProvider` :

```ts
const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
  if (event === 'INITIAL_SESSION' && !newSession) {
    checkOffline().then((offline) => {
      setWaitingForNetwork(offline);
      setIsLoading(false);
    });
    return;
  }
  setSession(newSession);
  setWaitingForNetwork(false);
  setIsLoading(false);
});
```

- `INITIAL_SESSION` : le premier message de Supabase, au démarrage (doc 03).
- `&& !newSession` : « et il n'y a pas de session ».
- `.then((offline) => …)` : une autre façon d'attendre une réponse, sans `await`. On ne met pas `async` sur cette fonction : dans le code installé, la version de `onAuthStateChange` qui accepte une fonction `async` est marquée « dépréciée » (elle peut se bloquer), et la doc la décrit comme sûre « sans fonction async ».
- Sans réseau : `waitingForNetwork` passe à `true`. On ne sait pas encore si tu es connectée.

Ensuite, deux façons de sortir de l'attente : « Réessayer », ou le retour du réseau.

```ts
const retrySession = useCallback(async () => {
  const { data } = await supabase.auth.getSession();
  if (data.session || !(await checkOffline())) {
    setSession(data.session);
    setWaitingForNetwork(false);
  }
}, []);
```

`getSession()` redemande la session à Supabase, qui renouvelle le jeton s'il le peut. Si une session revient : l'Accueil. Si aucune ne revient **et** que le réseau est là : tu n'étais vraiment pas connectée, Connexion. Si on est toujours hors-ligne, on continue d'attendre.

```ts
useOnReconnect(
  useCallback(() => {
    if (waitingForNetwork) retrySession();
  }, [waitingForNetwork, retrySession]),
);
```

Le même hook que les écrans (4.2) : au retour du réseau, si on attendait, on appelle `retrySession`.

Dans `_layout.tsx`, pendant l'attente, on affiche l'état hors-ligne à la place de la navigation :

```tsx
if (waitingForNetwork) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      {statusBar}
      <LoadFailure offline onRetry={retrySession} />
    </View>
  );
}
```

`offline` écrit seul veut dire `offline={true}`.

---

## 5. Règles appliquées

- **Hors-ligne ou serveur ?** Sans données à l'écran : « Pas de connexion » si le téléphone dit qu'il n'a pas de réseau, erreur serveur sinon. Exemple : en mode avion, `isConnected` vaut `false` → « Pas de connexion ». En Wi-Fi, si Supabase répond une erreur → `isConnected` vaut `true` → « Impossible de charger tes abonnements. ».
- **Les données affichées restent.** Exemple : l'Accueil montre 7 abonnements et 107,05 €. Le réseau coupe, tu passes sur Statistiques puis reviens : les 7 abonnements et 107,05 € sont toujours là, avec le bandeau.
- **Rien n'est gardé sur le téléphone.** Tu fermes l'app sans réseau et tu la rouvres : plus de données, l'état « Pas de connexion ».
- **Rechargement automatique** au retour du réseau, sur chaque écran ouvert.
- **Pas d'attente inutile** : « Pas de connexion » s'affiche dès que le téléphone signale la coupure, sans attendre les environ 7 s de nouvelles tentatives de la lecture.
- **Une action ratée ne change rien** à l'écran, et le toast dit pourquoi.
- **Accessibilité** : `role="alert"` et annonce immédiate ; bandeau d'au moins 44 points ; le texte porte l'information, l'icône ne fait que l'illustrer.

---

## 6. Les tests

`orbit/__tests__/network-test.ts` (nouveau), 11 tests, dans `npm test` :

- `isOffline` : mode avion → hors-ligne ; Wi-Fi sans internet (cas Android) → hors-ligne ; Wi-Fi et données mobiles → en ligne ; état encore inconnu (`{}`) → en ligne, on tente la requête.
- `loadView` : chargement ; « Pas de connexion » sans données (même pendant un chargement) ; erreur serveur avec réseau ; données gardées avec bandeau quand le réseau coupe ; bandeau retiré au retour du réseau.
- `failureMessage` : le toast hors-ligne sans réseau, celui du cahier des charges avec.

Les écrans eux-mêmes (ce qui s'affiche vraiment) se vérifient à la main, en 8. Les tests de composant arrivent à l'étape 19.

---

## 7. Configuration à faire toi-même

### 7.1 Le module est installé

Rien à faire : `npx expo install expo-network` a déjà été lancé depuis `orbit/`. Il a ajouté `"expo-network": "~58.0.6"` dans `package.json`. Sur Android, ses permissions (`ACCESS_NETWORK_STATE`, `ACCESS_WIFI_STATE`) sont ajoutées d'office au build.

### 7.2 Faut-il un nouveau build ?

**Oui**, pour les builds de développement. `expo-network` contient du code natif (Swift et Kotlin). Le build déjà installé ne le contient pas : sans nouveau build, l'app s'arrête dès qu'elle l'appelle.

| Appareil | À faire |
| --- | --- |
| Simulateur iOS, dans Expo Go | Rien : Expo Go contient déjà `expo-network` |
| Simulateur iOS, build de développement | `npx expo run:ios` |
| Émulateur Android | `npx expo run:android` |
| iPhone 13 | `npx expo run:ios --device` (puis choisir l'iPhone), ou le build Release de 8.3 |

Toutes ces commandes se lancent depuis `orbit/`. Si le port 8081 est pris, ajoute `--port 8082`.

---

## 8. Vérifier que ça marche

Avant tout : sois connectée au compte de démo, avec des abonnements. Le scénario est le même sur chaque appareil, seule la façon de couper le réseau change.

**Le scénario (à faire sur chaque appareil)**

1. **Le bandeau, et les données qui restent.** Ouvre l'Accueil avec réseau. Coupe le réseau. Va sur Statistiques, puis reviens sur l'Accueil.
   → La liste et le total sont toujours là. Le bandeau orangé « Pas de connexion · Tu vois tes dernières données chargées. » apparaît sous « Mes abonnements », et sous le titre des Statistiques.
2. **Une pause sans réseau.** Glisse une ligne vers la droite, touche « Pause ».
   → La ligne ne change pas. Toast : « Pas de connexion / Rien n'a été enregistré, réessaie une fois connecté. » avec « Réessayer ».
3. **Une suppression sans réseau.** Glisse une ligne vers la gauche, touche « Supprimer », confirme.
   → La ligne est toujours là, même toast.
4. **Le formulaire sans réseau.** Touche « + », tape un nom et un prix, touche « Ajouter l'abonnement ».
   → Le formulaire reste ouvert avec ta saisie, le toast apparaît au-dessus du bouton, le bouton redevient utilisable.
5. **La fiche sans réseau.** Ferme le formulaire, touche un abonnement.
   → « Pas de connexion », l'icône de Wi-Fi barré et « Réessayer » : la fiche se recharge à chaque ouverture.
6. **Le retour du réseau.** Reste sur la fiche, rallume le réseau, ne touche à rien.
   → En 3 secondes au plus, la fiche s'affiche. De retour sur l'Accueil, plus de bandeau. Une pause marche, avec son toast habituel.
7. **L'ouverture sans réseau.** Ferme complètement l'app, coupe le réseau, rouvre-la.
   → « Pas de connexion » au centre de l'Accueil (session encore valide), ou en plein écran (session à renouveler). **Jamais l'écran Connexion.** Rallume le réseau sans rien toucher : la liste apparaît seule.
8. **Lecteur d'écran** (facultatif). VoiceOver ou TalkBack activé, refais le test 1 ou 2.
   → Le bandeau ou le toast est lu dès qu'il apparaît.

### 8.1 Simulateur iOS : couper le Wi-Fi du Mac

Le simulateur utilise le réseau du Mac. Il n'a pas de mode avion à lui.

1. Lance l'app : `npx expo start --port 8082`, puis touche `i` (Expo Go), ou `npx expo run:ios` (build de développement).
2. Pour couper : barre des menus du Mac > icône Wi-Fi > désactive **Wi-Fi**. Si un câble réseau est branché au Mac, débranche-le aussi.
3. Pour rétablir : réactive le Wi-Fi.

Metro tourne **sur le Mac lui-même** : le simulateur continue de le joindre sans Wi-Fi. Tu peux donc recharger l'app sans problème. Attention : pendant la coupure, tout ce qui passe par internet sur le Mac est coupé aussi (Claude Code compris).

Pour l'étape 6, ferme l'app dans le simulateur : `Cmd + Shift + H` deux fois, puis balaye Orbit (ou Expo Go) vers le haut.

### 8.2 Émulateur Android : le mode avion de l'émulateur

1. Lance l'app : `npx expo run:android` (nouveau build, voir 7.2).
2. Pour couper : dans l'émulateur, fais glisser deux fois depuis le haut de l'écran, puis touche **Mode avion**. Vérifie que l'icône d'avion apparaît en haut.
3. Pour rétablir : touche à nouveau **Mode avion**.

Autre méthode, depuis un terminal du Mac :

```sh
adb shell cmd connectivity airplane-mode enable
adb shell cmd connectivity airplane-mode disable
```

Le code JavaScript de l'app est déjà chargé : même si l'émulateur perd Metro, l'app continue de tourner. Ne recharge pas l'app pendant la coupure (`r` dans le terminal ou double `R`). Si un message « disconnected from Metro » apparaît, ignore-le.

**Test 7 : un build Release.** Le build de développement va chercher le code JavaScript auprès de Metro à chaque ouverture. Rouvert en mode avion, il affiche un écran rouge « Unable to load script » (vu le 30 nov.) : c'est une limite du build de développement, pas d'Orbit. Le build Release embarque le code :

```sh
npx expo run:android --variant release
```

Il est signé avec la même clé de test (`debug.keystore`) que le build de développement, et le remplace. Pour revenir au développement : `npx expo run:android --port 8082`.

**Le premier build Release a échoué** (30 nov.), avec `ReferenceError: window is not defined`, avant même la compilation Android. Cause : dans `app.json`, la partie `web` contenait `"output": "server"`, laissé par le modèle de projet de l'étape 00. D'après la doc Expo (configuration `web.output`, et page « API Routes »), cette valeur active depuis le SDK 58 des « routes serveur » pour le web. Un build Release prépare alors aussi ce serveur, en faisant tourner l'app sur le Mac, hors de tout téléphone. Le stockage de la session (`AsyncStorage`) y cherche `window`, qui n'existe que dans un navigateur, et tout s'arrête. Orbit n'a ni version web ni routes serveur : la ligne est retirée, et la valeur par défaut, `single` (une simple page web), s'applique. Ce réglage ne touche que le web : pas besoin de `prebuild`. Sans cette correction, le build Release de l'iPhone et le fichier installable de l'étape 22 auraient échoué de la même façon.

Le build Release a ensuite réussi (6 min 49 s la première fois). Le terminal doit trouver Java : celui d'Android Studio, réglé dans `~/.zshrc` (`JAVA_HOME`). Si le verrouillage est activé, l'app s'ouvre sur la demande d'empreinte ; sur l'émulateur, on la valide avec Extended controls (les trois points à droite de l'émulateur) > Fingerprint > **Touch sensor**, ou `adb -e emu finger touch 1`.

### 8.3 iPhone 13 : un build Release

En mode avion, l'iPhone perd **aussi** Metro, qui passe par le Wi-Fi. Deux méthodes.

**Méthode recommandée : un build Release.** Il embarque tout le code dans l'app, et n'a plus besoin de Metro. C'est exactement ce que vivra un utilisateur.

1. Branche l'iPhone au Mac, déverrouillé.
2. Depuis `orbit/` : `npx expo run:ios --configuration Release --device`, puis choisis l'iPhone 13 dans la liste.
3. L'app s'installe et s'ouvre. Pas de Metro nécessaire : tu peux débrancher l'iPhone.
4. Pour couper : Centre de contrôle (glisser depuis le coin haut droit) > **Mode avion**. Vérifie aussi que le Wi-Fi est bien gris (iOS peut garder le Wi-Fi allumé en mode avion s'il l'a déjà été une fois) : touche l'icône Wi-Fi pour l'éteindre.
5. Pour rétablir : désactive le mode avion, puis rallume le Wi-Fi.

Ce build remplace le build de développement sur l'iPhone (même identifiant d'app). Pour revenir au développement ensuite : `npx expo run:ios --device`.

**Méthode rapide : le build de développement, sans recharger.** Après `npx expo run:ios --device`, ouvre l'app avec le réseau, puis active le mode avion. Le code déjà chargé continue de tourner. Ça suffit pour les étapes 1 à 5. **Pas pour l'étape 6** : rouvrir l'app demanderait Metro, injoignable en mode avion.

### Résultats

| Test | Simulateur iOS (build de dév.) | Émulateur Android (build de dév., puis Release pour le 7) | iPhone 13 (Release) |
| --- | --- | --- | --- |
| 1. Bandeau, données gardées | OK (30 nov.) | OK (30 nov.) | OK (30 nov.) |
| 2. Pause sans réseau | OK (30 nov.) | OK (30 nov.) | OK (30 nov.) |
| 3. Suppression sans réseau | OK (30 nov.) | OK (30 nov.) | OK (30 nov.) |
| 4. Formulaire sans réseau | OK (30 nov.) | OK (30 nov.) | OK (30 nov.) |
| 5. Fiche sans réseau | OK (30 nov.) | OK (30 nov.) | OK (30 nov.) |
| 6. Retour du réseau | OK après les deux corrections (30 nov.) | OK, données revenues tout de suite, pause qui marche (30 nov.) | OK (30 nov.) |
| 7. Ouverture sans réseau | OK (30 nov.) | OK en build Release (30 nov.) ; impossible en build de développement (Metro injoignable) | OK (30 nov.) |
| 8. Lecteur d'écran | Non fait (VoiceOver testé sur l'iPhone) | OK, TalkBack lit le bandeau (30 nov.) | OK, VoiceOver (30 nov.) |

**Le 30 nov., sur le simulateur iOS** (tests 6 et 7) : après le retour du Wi-Fi, l'écran restait sur « Pas de connexion ». « Réessayer » rechargeait bien les données, mais le bandeau restait. Cause : l'écouteur d'`expo-network` avait signalé la coupure, mais jamais le retour du réseau. Pourtant, une question ponctuelle (`getNetworkStateAsync`, utilisée par « Réessayer ») répondait juste. Dans le code natif du module (`node_modules/expo-network/ios/NetworkModule.swift`), l'écouteur garde le même observateur réseau d'Apple (`NWPathMonitor`), alors que chaque question en crée un neuf. Correction : tant qu'on est hors-ligne, `useOnReconnect` repose la question toutes les 3 secondes (4.2).

**Le 30 nov., après cette correction** : tests 6 et 7 réussis, mais au test 6, « Impossible de charger tes abonnements. » s'affichait une seconde avant les données. Cause : deux vérifications du réseau qui se contredisaient pendant que le réseau revenait (4.3). Correction : les chargements ne vérifient plus le réseau eux-mêmes. Les lignes `NSURLErrorDomain Code=-1009 "The Internet connection appears to be offline."` du terminal sont normales : iOS note chaque requête partie sans réseau, puis `supabase-js` réessaie.

Vérifié par moi le 27 nov., puis après la correction du 30 nov. : `npx tsc --noEmit`, `npx expo lint`, `npm test` (149 tests) passent.

---

## 9. Ce qui reste à surveiller

- **iPhone : Wi-Fi sans internet.** Sur iOS, `expo-network` ne sait pas qu'un Wi-Fi n'a pas internet. Dans ce cas, l'app affiche l'erreur serveur, pas « Pas de connexion ». Elle reste utilisable avec « Réessayer ».
- **Coupure pendant un rechargement, données à l'écran, erreur serveur.** Si des données sont affichées et que le serveur (et non le réseau) échoue, les données restent, sans bandeau ni message. On ne le voit qu'au prochain essai.
- **Ouverture du formulaire « Modifier » sans réseau.** Le bouton n'apparaît que sur une fiche chargée. Mais si le formulaire s'ouvre et ne peut pas lire l'abonnement, il garde l'ancien affichage : le texte rouge « Impossible de charger tes abonnements. » en bas, sans état hors-ligne.
- **Feuille du tag.** La création ou la modification d'un tag sans réseau garde son texte rouge dans la feuille (« Ça n'a pas marché, réessaie. »), sans mention du réseau.
- **Connexion et Inscription** sans réseau : leurs messages d'erreur n'ont pas changé.
- **Retour du réseau pendant l'attente de session** : si Supabase n'est pas encore joignable au tout premier instant, l'app peut montrer Connexion un court moment, puis revenir seule à l'Accueil quand Supabase renouvelle le jeton.
- **Question répétée** : hors-ligne, chaque écran ouvert (et la session, si elle attend) repose la question toutes les 3 secondes. Ça s'arrête dès que le réseau revient.
- **Erreur serveur** : pas de manipulation simple pour la provoquer avec réseau. Une fausse adresse Supabase dans `.env` ne marche pas : la session est rangée sous le nom du projet, l'app ouvrirait Connexion. La règle est couverte par les tests de `loadView`.
- **Animations** du bandeau (apparition en fondu) : étape 20.
- **Maquette** : l'état hors-ligne et le bandeau n'y sont pas. Ajoutés à `refs/Orbit — Changements à reporter dans la maquette.md`.

---

## 10. Pour l'expliquer à l'oral

« La checklist demande un état hors-ligne distinct de l'erreur serveur. Pour savoir si le téléphone a du réseau, j'ai comparé les deux modules de la doc Expo et pris `expo-network`. Il est maintenu par Expo, et il suit le réseau en direct, sans appeler de service tiers. Sur le simulateur, son écouteur ne voyait pas le réseau revenir : tant qu'on est hors-ligne, l'app repose donc la question toutes les 3 secondes.

La décision est dans une fonction pure, `loadView`, testée. Elle reçoit trois informations : a-t-on déjà des données, le dernier chargement a-t-il échoué, est-on hors-ligne. Si des données sont déjà affichées, on les garde, avec un bandeau quand le réseau coupe. Sinon, sans réseau, c'est « Pas de connexion » ; avec réseau, c'est l'erreur serveur. On regarde le réseau au moment d'afficher, donc l'écran se corrige tout seul si le téléphone signale la coupure un peu après l'échec.

Deux détails. `supabase-js` réessaie une lecture pendant environ 7 secondes avant d'abandonner : l'écran n'attend pas, il affiche "Pas de connexion" dès que le téléphone signale la coupure. Et un petit hook, `useOnReconnect`, recharge chaque écran ouvert au retour du réseau. Il est la seule source d'avis sur le réseau : une seconde vérification, au retour du Wi-Fi, a contredit la première et fait apparaître l'erreur serveur une seconde.

Pour les actions, une écriture ratée ne change rien à l'écran, et le toast dit s'il manquait le réseau.

Enfin, j'ai vérifié dans le code de Supabase qu'une coupure ne déconnecte pas : un échec de renouvellement du jeton dû au réseau garde la session. Un cas restait : l'app ouverte sans réseau avec un jeton expiré, où Supabase répond « pas de session ». Dans ce cas, j'affiche « Pas de connexion » au lieu de Connexion, et je redemande la session au retour du réseau.

L'app ne garde rien hors ligne : c'est un choix, la synchronisation est hors périmètre. »

---

## Pour aller plus loin

- `expo-network` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/network/
- `@react-native-community/netinfo` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/netinfo/
- README de NetInfo (réglages de vérification d'internet) : https://github.com/react-native-netinfo/react-native-netinfo
- Accessibilité React Native (`role`, `aria-live`) : https://reactnative.dev/docs/accessibility
- `AccessibilityInfo.announceForAccessibility` : https://reactnative.dev/docs/accessibilityinfo
- Expo CLI, build Release (`--configuration Release`) : https://docs.expo.dev/more/expo-cli/
- Supabase, `onAuthStateChange` : https://supabase.com/docs/reference/javascript/auth-onauthstatechange
- Supabase, `getSession` : https://supabase.com/docs/reference/javascript/auth-getsession
