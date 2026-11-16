# Étape 12 — Modifier, mettre en pause, reprendre, supprimer

## En une phrase

On peut maintenant **agir** sur un abonnement : le modifier, le mettre en pause, le reprendre ou le supprimer, depuis sa fiche ou en faisant glisser sa ligne sur l'accueil. Chaque action est confirmée par un **toast** de 5 secondes qui propose « Annuler », et l'accueil affiche « Tu économises X € par mois grâce à tes pauses ».

C'est la fonctionnalité F7 du cahier des charges, avec les toasts et les gestes de F3.

---

## 1. Les notions à connaître

Déjà vus : composant, props, état (doc 01), contexte et Provider (doc 03), `async` / `await`, `try` / `catch` (docs 03 et 05), hook (doc 01), `useFocusEffect` (doc 05), route dynamique et paramètre (doc 11), `Modal` et fenêtre de confirmation (doc 10), action d'accessibilité (doc 10), AsyncStorage (doc 08b).

**Toast**
Un petit bandeau qui apparaît en bas de l'écran pendant quelques secondes pour confirmer une action (« Netflix en pause »), puis disparaît tout seul. Comme le ticket qu'on reçoit à une caisse : il prouve que c'est fait, et on peut s'en servir pour revenir en arrière tant qu'on l'a en main.

**Annuler (undo)**
Revenir à l'état d'avant. L'app ne « retient » pas l'action : elle fait l'action **inverse**. Pour annuler une suppression, elle recrée l'abonnement. Pour annuler une pause, elle le reprend.

**Écouteur (listener)**
Une fonction qu'on inscrit sur une liste pour être prévenu d'un événement, comme s'abonner à une newsletter. Ici, l'accueil et la fiche s'inscrivent pour être prévenus « une donnée a changé », et se rechargent.

**Minuteur (`setTimeout`)**
Demande à JavaScript d'exécuter une fonction plus tard : `setTimeout(fonction, 5000)` l'exécute dans 5 000 millisecondes, soit 5 secondes. `clearTimeout` annule un minuteur avant qu'il ne sonne.

**`useRef` (une référence)**
Une petite boîte qui garde une valeur d'un affichage à l'autre, **sans redessiner l'écran** quand on change son contenu. On lit et on écrit dans `boite.current`. Différence avec un état (`useState`, doc 01) : changer un état redessine l'écran, changer une référence non. On s'en sert pour ce que l'écran n'a pas besoin d'afficher : un minuteur, la ligne ouverte en ce moment.

**Valeur animée (shared value)**
Avec `react-native-reanimated`, un nombre qui peut changer en douceur directement sur le **fil d'interface**, la partie du téléphone qui dessine l'écran, sans repasser par le code de l'app. Résultat : l'animation reste fluide même si l'app est occupée ailleurs.

**Geste de glissement (swipe)**
Poser le doigt sur une ligne et la faire glisser sur le côté pour faire apparaître des boutons cachés derrière elle, comme dans l'app Mail de l'iPhone.

---

## 2. Ce que l'on voit à l'écran

**Le toast**, en bas de l'écran, sur fond sombre :

- une pastille ronde lime avec une coche (orange avec un « ! » pour une erreur) ;
- le titre en gras, et parfois une deuxième ligne plus claire ;
- à droite, un bouton (« Annuler » ou « Réessayer ») ;
- en bas, une fine barre lime qui se vide en 5 secondes.

Sur l'accueil, il se pose au-dessus de la barre d'onglets, et le bouton « + » remonte pour ne pas le cacher. Dans la fiche, il se pose au-dessus des boutons du bas.

**Les textes** viennent du tableau « Messages de confirmation » du cahier des charges :

| Action | Abonnement | Essai gratuit | Bouton |
| --- | --- | --- | --- |
| Ajout | « Netflix ajouté · prochain prélèvement le 29 nov. » | « Essai Disney+ ajouté · gratuit jusqu'au 21 nov. » | Annuler |
| Modification | « Netflix modifié » | « Essai Disney+ modifié » | — |
| Pause | « Netflix en pause · 13,49 € économisés par mois » | impossible | Annuler |
| Reprise | « Netflix repris · prochain prélèvement le 29 nov. » | — | Annuler |
| Suppression | « Netflix supprimé d'Orbit » | « Essai Disney+ supprimé · pense à le résilier chez le service » | Annuler |
| Erreur | « Ça n'a pas marché, réessaie. » | idem | Réessayer |

**La suppression demande deux confirmations**, à ta demande : d'abord la fenêtre de la maquette, « Supprimer Netflix ? » / « Il sera retiré d'Orbit et de tes rappels. Ça ne le résilie pas chez le service. » (pour un essai : « L'essai sera retiré d'Orbit, mais pas résilié : pense à le faire chez le service. »), puis le toast avec « Annuler ». Le cahier disait « suppression immédiate » : il a été mis à jour.

**Le formulaire en modification** : « Modifier » dans la fiche ouvre le même formulaire, prérempli, titré « Modifier l'abonnement », avec le bouton « Enregistrer ».

**La ligne des économies**, sous la carte du total, sur fond vert pâle : « Tu économises 23,49 € par mois grâce à tes pauses ». Elle n'apparaît que si au moins un abonnement est en pause.

**Les gestes sur une ligne de l'accueil :**

| Geste | Ce qui apparaît | Effet |
| --- | --- | --- |
| Glisser vers la gauche | Panneau rouge « Supprimer » | Le toucher ouvre la confirmation |
| Glisser loin vers la gauche (plus de 220 points) puis relâcher | — | Ouvre directement la confirmation |
| Glisser vers la droite | Panneau lime « Pause », ou « Reprendre » | Met en pause ou reprend, avec le toast |
| Glisser vers la droite sur un essai | Rien | Un essai ne se met pas en pause |

Une seule ligne s'ouvre à la fois. Faire défiler la liste, ou toucher la ligne ouverte, la referme.

---

## 3. Ce qui a été fait

### 3.1 Les textes et les économies : `orbit/src/lib/toast-messages.ts` (nouveau) et `billing.ts`

Les textes des toasts sont des fonctions pures (doc 04), donc testables sans écran.

```ts
export function addedMessage(sub: Sub, today: Date = new Date()): string {
  return inTrial(sub, today)
    ? `Essai ${sub.name} ajouté · gratuit jusqu’au ${due(sub, today)}`
    : `${sub.name} ajouté · prochain prélèvement le ${due(sub, today)}`;
}
```

- `inTrial(sub, today)` : vrai si l'abonnement est encore en essai (règle de `reminder`, doc 08b).
- `due(sub, today)` : la prochaine échéance au format court, « 29 nov. » (`formatShortDate`, doc 04).
- Le « · » sépare le titre de la deuxième ligne. Le toast coupe le texte à cet endroit (section 3.3).

Les autres fonctions suivent le même modèle : `editedMessage`, `pausedMessage`, `resumedMessage`, `deletedMessage`, et `deleteConfirmation`, qui renvoie le titre et le texte de la fenêtre « Supprimer Netflix ? ».

**Le montant de la pause.** Un annuel en pause économise son prix ÷ 12 par mois :

```ts
const monthly = sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12;
```

**Exemple.** Assurance 120 € par an : « Assurance en pause · 10,00 € économisés par mois ».

**Les économies du mois**, dans `billing.ts` :

```ts
export function monthlySavings(subs: Pick<Subscription, 'price' | 'billing_cycle' | 'is_paused'>[]): number {
  const cents = subs
    .filter((sub) => sub.is_paused)
    .reduce((sum, sub) => sum + (sub.billing_cycle === 'monthly' ? sub.price : sub.price / 12) * 100, 0);
  return Math.round(cents) / 100;
}
```

- `.filter((sub) => sub.is_paused)` : ne garde que les abonnements en pause.
- `.reduce(…, 0)` : additionne, en partant de 0 (doc 04). On compte en centimes (`* 100`) puis on arrondit, pour éviter les erreurs d'arrondi des nombres à virgule (même règle que le total, doc 04).
- C'est le **prix d'origine** qui compte : en pause, le coût mensuel vaut 0 (il sort du total), mais l'économie, elle, vaut le prix habituel.

**Exemple.** Netflix 13,49 € par mois et Assurance 120 € par an en pause : 13,49 + 10,00 = 23,49 €.

### 3.2 Parler à la base : `orbit/src/lib/subscriptions.ts`

**Prévenir les écrans.** C'est la pièce qui permet « Annuler » :

```ts
const listeners = new Set<() => void>();

export function onSubscriptionsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyChange() {
  listeners.forEach((listener) => listener());
}
```

- `new Set()` : une liste sans doublon. Elle contient les fonctions des écrans à prévenir.
- `onSubscriptionsChange(listener)` : inscrit une fonction, et renvoie une autre fonction qui la **désinscrit**.
- `notifyChange()` : appelle toutes les fonctions inscrites.
- Chaque fonction qui modifie la base (`createSubscription`, `updateSubscription`, `setSubscriptionPaused`, `deleteSubscription`, `restoreSubscription`) appelle `notifyChange()` après avoir réussi.

**Pourquoi c'est nécessaire.** Le bouton « Annuler » du toast agit **sans passer par un écran**. Sans cette liste, l'accueil ne saurait pas qu'un abonnement vient d'être recréé, et ne l'afficherait qu'au prochain retour sur l'écran.

Le hook `useSubscriptions` (doc 05) s'inscrit avec une seule ligne :

```ts
useEffect(() => onSubscriptionsChange(refresh), [refresh]);
```

`useEffect` lance la fonction quand l'écran apparaît, et appelle ce qu'elle renvoie (la désinscription) quand il disparaît. On ne garde donc jamais un écran fermé dans la liste.

**Créer et récupérer l'abonnement.**

```ts
const { data, error } = await supabase.from('subscriptions').insert(input).select().single();
```

- `.insert(input)` : ajoute la ligne.
- `.select()` : demande à Supabase de **renvoyer** la ligne créée. Sans cela, l'insertion ne renvoie rien, comme le précise sa documentation.
- `.single()` : une seule ligne, sous forme d'objet et non de liste.
- On a besoin de la ligne créée pour son **identifiant** : « Annuler » doit savoir quel abonnement supprimer.

**La pause et la reprise.**

```ts
export async function setSubscriptionPaused(id: string, pausedAt: string | null): Promise<void> {
  const { error } = await supabase
    .from('subscriptions')
    .update({ is_paused: pausedAt !== null, paused_at: pausedAt })
    .eq('id', id);
```

- `pausedAt` : la date et l'heure du début de la pause, ou `null` pour reprendre.
- `is_paused: pausedAt !== null` : en pause dès qu'il y a une date.
- Pourquoi passer la date plutôt que « oui / non » ? Pour annuler une **reprise**, il faut remettre l'**ancienne** date de pause, pas la date du jour. C'est elle qui servira au compteur « économisés depuis le début » des statistiques (étape 13).

**Recréer à l'identique.**

```ts
export async function restoreSubscription(sub: Subscription): Promise<void> {
  const { error } = await supabase.from('subscriptions').insert({
    id: sub.id,
    name: sub.name,
    …
    created_at: sub.created_at,
  });
```

On réinsère la ligne avec **toutes** ses colonnes, y compris son identifiant et sa date de création. L'abonnement revient exactement comme avant : même tag, même date de pause, même place dans les statistiques. La documentation de Supabase montre qu'on peut fournir soi-même l'identifiant à l'insertion.

**Ce que fait la base, ce que fait l'app.** La base enregistre, met à jour `updated_at` (trigger, doc 02) et applique la RLS : on ne peut supprimer, ou recréer, que ses propres abonnements. L'app, elle, garde l'abonnement supprimé en mémoire pendant les 5 secondes du toast, pour pouvoir le recréer.

### 3.3 Le toast : `orbit/src/components/toast.tsx` (nouveau)

Il est en trois morceaux.

**1. Le fournisseur (`ToastProvider`)**, posé une fois dans `orbit/src/app/(app)/_layout.tsx`, autour de tous les écrans de l'app. Il garde le toast en cours dans un état et le partage par un contexte (doc 03).

```tsx
const showToast = useCallback((next: ToastData) => {
  if (timer.current) clearTimeout(timer.current);
  setToast({ ...next, id: Date.now() });
  AccessibilityInfo.announceForAccessibility(next.message.replace(' · ', ', '));
  timer.current = setTimeout(() => setToast(null), motion.toastLife);
}, []);
```

- `clearTimeout(timer.current)` : si un toast était déjà affiché, on arrête son minuteur. Le nouveau **remplace** l'ancien, comme le demande le cahier.
- `id: Date.now()` : un numéro unique (l'heure en millisecondes). Il sert à relancer la barre (point 3).
- `AccessibilityInfo.announceForAccessibility(…)` : fait **lire le message à voix haute** par VoiceOver ou TalkBack. Le « · » devient une virgule pour une lecture naturelle.
- `setTimeout(() => setToast(null), motion.toastLife)` : dans 5 secondes (`toastLife` vaut 5 000 dans `theme.ts`), on efface le toast.
- `timer` est un `useRef` (section 1) : il garde le minuteur d'un affichage à l'autre, sans redessiner l'écran.

**Pourquoi le fournisseur est au-dessus de tous les écrans ?** Quand on supprime depuis la fiche, la fiche se ferme. Si le toast vivait dans la fiche, il disparaîtrait avec elle. Placé au-dessus, il survit au retour à l'accueil.

**2. L'emplacement (`ToastHost`).** Chaque écran pose un `<ToastHost bottom={…} />` à l'endroit où le toast ne cache rien : 12 points au-dessus de la barre d'onglets sur l'accueil, au-dessus des boutons du bas dans la fiche.

**3. La carte du toast.**

```tsx
const [title, ...rest] = toast.message.split(' · ');
```

`split(' · ')` coupe le texte en morceaux au niveau du « · ». `[title, ...rest]` range le premier morceau dans `title` et tous les suivants dans `rest`. Le titre s'affiche en gras, le reste en dessous.

**La barre des 5 secondes**, avec `react-native-reanimated` :

```tsx
const remaining = useSharedValue(1);
useEffect(() => {
  remaining.value = withTiming(0, { duration: motion.toastLife, easing: Easing.linear });
}, [remaining]);
const barStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: remaining.value }] }));
```

- `useSharedValue(1)` : une valeur animée qui part de 1 (barre pleine).
- `withTiming(0, { duration: 5000, easing: Easing.linear })` : la fait descendre jusqu'à 0 en 5 secondes, à vitesse constante (`linear`).
- `useAnimatedStyle` : transforme la valeur en style. `scaleX` est l'étirement horizontal : à 1 la barre fait toute la largeur, à 0,5 la moitié, à 0 elle a disparu.
- `transformOrigin: 'left'` (dans les styles) : la barre rétrécit vers la gauche, au lieu de rétrécir vers son centre.
- `key={toast.id}` sur la carte : un nouveau toast a un nouveau numéro, donc React **recrée** la carte, et la barre repart de 1.

**Le bouton du toast** appelle d'abord `onHide()` (le toast disparaît), puis l'action (« Annuler » ou « Réessayer »).

### 3.4 Les actions : `orbit/src/hooks/use-subscription-actions.ts` (nouveau)

Un hook qui regroupe la pause, la reprise et la suppression, pour que la fiche et les gestes de l'accueil utilisent **le même code**.

```ts
const togglePause = useCallback(
  async function toggle(sub: Subscription): Promise<boolean> {
    const pausing = !sub.is_paused;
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
      action: { label: 'Annuler', onPress: () => undo(() => setSubscriptionPaused(sub.id, pausing ? null : previous)) },
    });
    return true;
  },
  [failed, showToast, undo],
);
```

- `pausing = !sub.is_paused` : s'il n'est pas en pause, on le met en pause ; sinon on le reprend.
- `if (pausing && reminder(sub).trial) return false;` : un essai ne se met jamais en pause. Cette garde protège même si un bouton l'oubliait.
- `previous = sub.paused_at` : on note l'ancienne date de pause **avant** de la changer, pour pouvoir annuler.
- `new Date().toISOString()` : la date et l'heure de maintenant, au format que comprend la base (« 2026-11-16T15:04:00.000Z »).
- `catch { failed(() => toggle(sub)); }` : en cas d'échec (réseau coupé), rien n'a changé dans la base, donc rien ne change à l'écran. Un toast d'erreur propose « Réessayer », qui relance la même fonction (`toggle` s'appelle elle-même, d'où son nom).
- L'action « Annuler » fait l'inverse : `null` pour annuler une pause, `previous` pour annuler une reprise.

`remove` suit le même modèle avec `deleteSubscription`, et son « Annuler » appelle `restoreSubscription(sub)`.

```ts
const undo = useCallback(
  function run(change: () => Promise<void>) {
    change().catch(() => failed(() => run(change)));
  },
  [failed],
);
```

`undo` lance l'action inverse. Si elle échoue, le toast d'erreur propose de la relancer. `.catch(…)` est l'équivalent de `try / catch` pour une promesse (doc 03).

### 3.5 La fiche : `orbit/src/app/(app)/subscription/[id].tsx`

- **« Modifier »** ouvre le formulaire avec l'identifiant : `router.navigate({ pathname: '/subscription-form', params: { id: subscription.id } })`.
- **« Mettre en pause » / « Reprendre »** appellent `togglePause(sub)`.
- **« Supprimer »** ouvre la fenêtre de confirmation (`ConfirmDialog`, doc 10). La confirmer appelle `remove(sub)`.
- Pendant une action, `busy` grise les boutons pour éviter un double appui.

**Comment la fiche se ferme après une suppression.** Elle s'est inscrite elle aussi aux changements :

```tsx
useEffect(() => onSubscriptionsChange(load), [load]);
```

Après la suppression, `load` redemande l'abonnement à la base, ne le trouve plus, et appelle `router.back()`. On revient donc à l'accueil, où le toast attend. La même règle gère un abonnement supprimé depuis un autre téléphone.

**Pourquoi pas un `router.back()` juste après la suppression ?** On aurait alors deux retours en arrière : le nôtre et celui du rechargement. Une première version utilisait un `useRef` pour les distinguer, mais le contrôle du code (`npx expo lint`, avec les règles du React Compiler) l'a refusé : on ne lit pas un `ref` dans une fonction préparée pendant l'affichage. Laisser le rechargement s'en charger règle les deux cas avec une seule règle.

### 3.6 Le formulaire en modification : `orbit/src/app/(app)/subscription-form.tsx`

```tsx
const { id } = useLocalSearchParams<{ id?: string }>();
const editing = Boolean(id);
```

- `id?` : l'identifiant est **facultatif**. Présent, le formulaire modifie ; absent, il crée.
- `Boolean(id)` : `true` s'il y a un identifiant, `false` sinon.

**Le préremplissage :**

```tsx
useEffect(() => {
  if (!id) return;
  fetchSubscription(id).then((sub) => {
    if (!sub) return;
    setName(sub.name);
    setPriceText(sub.price.toFixed(2).replace('.', ','));
    setStartDate(parseISO(sub.start_date));
    …
    setLoaded(true);
  });
}, [id]);
```

- On charge l'abonnement une fois, puis on remplit chaque état du formulaire.
- `sub.price.toFixed(2).replace('.', ',')` : 13.49 devient « 13,49 », avec la virgule, comme si on l'avait tapé.
- `parseISO('2026-01-29')` : transforme le texte de la base en date (date-fns, doc 04).
- `loaded` : tant que l'abonnement n'est pas chargé, le bouton « Enregistrer » reste grisé, pour ne pas enregistrer un formulaire vide.

**« Ton total passera à… »** retire l'ancien coût avant d'ajouter le nouveau :

```tsx
const totalAfter = monthlyTotal(subscriptions.filter((sub) => sub.id !== id)) + added;
```

**Exemple.** Total 107,05 €, on passe Netflix de 13,49 € à 15,99 € : 107,05 − 13,49 + 15,99 = 109,55 €. Sans le filtre, on aurait compté Netflix deux fois (120,54 €).

**À l'enregistrement :**

```tsx
if (id) {
  await updateSubscription(id, input);
  showToast({ message: editedMessage(input) });
} else {
  const created = await createSubscription(input);
  showToast({
    message: addedMessage(created),
    action: { label: 'Annuler', onPress: () => undo(() => deleteSubscription(created.id)) },
  });
}
router.back();
```

Annuler un ajout supprime l'abonnement qu'on vient de créer. Une modification n'a pas d'« Annuler » : le cahier des charges n'en prévoit pas.

### 3.7 Les gestes : `orbit/src/components/swipeable-row.tsx` (nouveau)

La bibliothèque `react-native-gesture-handler` fournit `ReanimatedSwipeable` : on lui donne la ligne, et deux fonctions qui dessinent les panneaux cachés derrière.

**Préparer l'app.** Sa documentation demande d'envelopper toute l'app dans `GestureHandlerRootView`. C'est fait dans `orbit/src/app/_layout.tsx` :

```tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  …
</GestureHandlerRootView>
```

**La ligne glissable :**

```tsx
<ReanimatedSwipeable
  ref={swipeable}
  friction={1}
  leftThreshold={48}
  rightThreshold={48}
  overshootLeft={false}
  renderLeftActions={canPause ? () => <Pressable …>Pause</Pressable> : undefined}
  renderRightActions={(_progress, translation) => <DeleteAction translation={translation} … />}
  onSwipeableWillOpen={(direction) => { … }}
  onSwipeableClose={() => { isOpen.current = false; }}>
  <SubscriptionRow … />
</ReanimatedSwipeable>
```

- `friction={1}` : la ligne suit exactement le doigt.
- `leftThreshold` / `rightThreshold = 48` : au-delà de 48 points glissés, la ligne reste ouverte quand on lâche ; en deçà, elle revient.
- `overshootLeft={false}` : vers la droite, on ne peut pas tirer plus loin que le panneau « Pause ». Vers la gauche, on peut aller plus loin : c'est le « glisser jusqu'au bout ».
- `renderLeftActions` : le panneau qui apparaît quand la ligne part **vers la droite** (il est à gauche). `undefined` pour un essai : pas de panneau, donc pas de pause.
- `renderRightActions` : le panneau rouge « Supprimer », qui apparaît quand la ligne part **vers la gauche**. La bibliothèque lui passe `translation`, la distance glissée, sous forme de valeur animée.
- `ref={swipeable}` : donne accès à `close()` (refermer), `openRight()` (ouvrir), d'après la documentation.

**« Glisser jusqu'au bout ».**

```tsx
useAnimatedReaction(
  () => translation.value < -FULL_SWIPE,
  (past, previous) => {
    if (past !== previous) scheduleOnRN(onPastFullChange, past);
  },
);
```

- `useAnimatedReaction` (Reanimated) surveille une valeur animée. La première fonction calcule « a-t-on dépassé 220 points vers la gauche ? » (vers la gauche, la distance est négative, d'où `< -220`).
- La deuxième fonction est appelée quand la réponse change. `scheduleOnRN` (de `react-native-worklets`) fait passer l'information du fil d'interface au code de l'app, qui la range dans l'état `pastFull`.
- On ne prévient l'app que **quand le seuil est franchi**, pas à chaque point glissé : c'est plus léger.

Puis, au relâchement :

```tsx
onSwipeableWillOpen={(direction) => {
  isOpen.current = true;
  if (swipeable.current) onOpen(swipeable.current);
  if (direction === SwipeDirection.LEFT && pastFull) {
    close();
    onDelete();
  }
}}
```

- `SwipeDirection.LEFT` : la ligne est partie vers la gauche. La documentation ne le précisait pas : on l'a vérifié dans le code source de la bibliothèque installée.
- Si le seuil était dépassé, on referme la ligne et on demande la confirmation de suppression.
- `onOpen(...)` prévient l'accueil qu'une ligne s'ouvre (point suivant).

**Une seule ligne ouverte.** L'accueil garde la ligne ouverte dans un `useRef` :

```tsx
function handleRowOpen(methods: SwipeableMethods) {
  if (openRow.current && openRow.current !== methods) openRow.current.close();
  openRow.current = methods;
}
```

Si une autre ligne était ouverte, on la referme, puis on retient la nouvelle. `onScrollBeginDrag` sur la liste referme aussi la ligne ouverte dès qu'on fait défiler.

**Toucher une ligne ouverte la referme :**

```tsx
onPress={() => (isOpen.current ? close() : onPress())}
```

**Les équivalents sans geste.** VoiceOver et TalkBack ne savent pas faire glisser une ligne. La ligne déclare donc deux actions d'accessibilité (doc 10) :

```tsx
accessibilityActions={[
  ...(canPause ? [{ name: 'pause', label: paused ? 'Reprendre' : 'Mettre en pause' }] : []),
  { name: 'delete', label: 'Supprimer' },
]}
```

`...(condition ? [ … ] : [])` : on « déverse » (`...`) la liste de l'action pause seulement si la pause est possible. Sinon, on déverse une liste vide, et il ne reste que « Supprimer ».

**L'aide au geste.** Au premier abonnement d'un compte, la ligne s'entrouvre puis se referme, une seule fois par téléphone :

```tsx
useEffect(() => {
  if (!hint) return;
  const open = setTimeout(() => swipeable.current?.openRight(), 600);
  const close = setTimeout(() => { swipeable.current?.close(); onHintDone?.(); }, 1500);
  return () => { clearTimeout(open); clearTimeout(close); };
}, [hint, onHintDone]);
```

L'accueil passe `hint` à vrai quand la liste ne contient qu'un abonnement et que la clé `orbit.swipeHintSeen` d'AsyncStorage n'est pas encore à `true`. `onHintDone` l'y met, pour ne plus jamais la rejouer.

**Les coins.** Les panneaux sont posés **derrière** la ligne. Comme la ligne a des coins arrondis, un panneau carré dépassait dans ces coins (une fine teinte rouge, visible en test). Les panneaux ont donc les mêmes coins arrondis que la ligne.

### 3.8 L'accueil : `orbit/src/app/(app)/(tabs)/index.tsx`

- Chaque ligne est un `SwipeableRow`.
- La ligne des économies est affichée sous la carte du total quand `monthlySavings(subscriptions)` dépasse 0.
- La fenêtre « Supprimer … ? » est posée dans un `Modal` transparent, qui couvre tout l'écran, barre d'onglets comprise.
- `toast && styles.fabAboveToast` : quand un toast est affiché, le « + » remonte de la hauteur du toast plus 12 points.

### 3.9 Le thème : `orbit/src/constants/theme.ts`

- `toastAction` et `toastActionPressed` : le fond lime transparent du bouton du toast (dans la maquette, il était écrit en dur).
- `size.toast: 60` (hauteur minimale) et `size.swipeAction: 96` (largeur des panneaux de glissement).

---

## 4. Règles métier appliquées

| Règle | Exemple |
| --- | --- |
| La pause sort l'abonnement du total | Total 107,05 €, Netflix 13,49 € en pause → 93,56 € |
| La pause enregistre sa date de début | `paused_at` = « 2026-11-16T15:04:00Z » ; vidé à la reprise |
| Reprendre garde le calendrier d'origine | Netflix du 29 : repris le 16, prochain prélèvement le 29 |
| Un essai ne se met pas en pause | Pas de bouton, pas de panneau, garde dans le code |
| Économies par mois = prix d'origine des pauses | 13,49 € + 120 € / 12 = 23,49 € |
| Supprimer demande confirmation, puis propose « Annuler » | « Supprimer Netflix ? » → « Netflix supprimé d'Orbit » + « Annuler » |
| Annuler recrée à l'identique | Même identifiant, même tag, même date de pause |
| Une erreur ne change rien à l'écran | Réseau coupé : « Ça n'a pas marché, réessaie. » + « Réessayer » |

---

## 5. Les tests

10 tests de plus (91 en tout), dans `orbit/__tests__/toast-messages-test.ts` (nouveau) :

- chaque texte de toast, pour un abonnement et pour un essai (ajout, modification, pause, reprise, suppression) ;
- la pause d'un annuel (120 € → 10,00 € par mois) ;
- la fenêtre de confirmation, pour un abonnement et pour un essai ;
- `monthlySavings` : deux pauses dont un annuel (23,49 €), et 0 sans pause.

---

## 6. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (91 tests). Puis `npx expo start --port 8082` et la touche **i**.

### Résultats (16 novembre 2026, simulateur iPhone 17)

| Test | Résultat |
| --- | --- |
| Ajout : toast « … ajouté » ; « Annuler » supprime | Validé par toi |
| Pause et reprise depuis la fiche, avec « Annuler » | Validé par toi |
| Modification : formulaire prérempli, « … modifié » | Validé par toi |
| Suppression : confirmation, toast, « Annuler » recrée | Validé par toi |
| Ligne des économies | Conforme (capture) |
| Glisser vers la droite : pause / reprise ; rien sur un essai | Validé par toi |
| Glisser vers la gauche : « Supprimer », et glisser jusqu'au bout | Validé par toi |
| Une seule ligne ouverte ; toucher une ligne ouverte la referme | Validé par toi |
| Panneaux sans teinte dans les coins | Conforme (capture), après correction |

---

## 7. Ce qui reste à surveiller

- **L'aide au geste** n'a pas été vue : ton compte a déjà des abonnements. À vérifier avec un compte vide.
- **VoiceOver** : les actions « Mettre en pause » et « Supprimer » sont déclarées, l'écoute complète se fera à l'étape 18.
- **Animations** : le toast apparaît sans glisser, l'icône du panneau ne grossit pas au seuil, la ligne ne se replie pas en glissant vers « Abonnements en pause ». Étape 17.
- **Rappels** : la pause doit aussi couper les notifications ; elles arrivent à l'étape 15.
- **Recréer après la suppression du tag** : si le tag d'un abonnement est supprimé pendant les 5 secondes du toast, « Annuler » échoue (le tag n'existe plus) et propose « Réessayer ». Cas très rare.
- **Android** : gestes et toast non testés sur l'émulateur.

---

## 8. Pour l'expliquer à l'oral

« Pour agir sur un abonnement, j'ai créé un **hook** partagé, `useSubscriptionActions`, utilisé à la fois par la fiche et par les gestes de l'accueil : il fait l'action dans Supabase, puis affiche un **toast**. Chaque toast propose « Annuler », qui fait l'action **inverse** : reprendre après une pause, recréer la ligne à l'identique après une suppression, avec le même identifiant.

Le toast est un **contexte** placé au-dessus de tous les écrans : il survit au changement d'écran, par exemple quand la fiche se ferme après une suppression. Il disparaît après 5 secondes grâce à un minuteur, et sa barre se vide avec Reanimated, sur le fil d'interface.

Comme « Annuler » agit sans passer par un écran, les fonctions qui modifient la base **préviennent** les écrans inscrits, qui se rechargent seuls.

Les gestes utilisent `ReanimatedSwipeable` de `react-native-gesture-handler`. Pour l'accessibilité, chaque geste a un équivalent : des actions VoiceOver et TalkBack, et les boutons de la fiche. Enfin, une suppression demande deux confirmations, une fenêtre puis le toast, parce qu'une action destructrice doit toujours pouvoir être évitée ou annulée. »

---

## Pour aller plus loin

- `ReanimatedSwipeable` : https://docs.swmansion.com/react-native-gesture-handler/docs/components/reanimated_swipeable
- `useSharedValue` : https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue
- `withTiming` et `Easing` : https://docs.swmansion.com/react-native-reanimated/docs/animations/withTiming
- `useAnimatedStyle` : https://docs.swmansion.com/react-native-reanimated/docs/core/useAnimatedStyle
- `AccessibilityInfo.announceForAccessibility` : https://reactnative.dev/docs/accessibilityinfo
- Actions d'accessibilité : https://reactnative.dev/docs/accessibility
- Insérer et récupérer la ligne (`insert`, `select`) : https://supabase.com/docs/reference/javascript/insert
- Mettre à jour une ligne (`update`, `eq`) : https://supabase.com/docs/reference/javascript/update
