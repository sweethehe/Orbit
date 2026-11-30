# Étape 20 — La présentation et les animations

## En une phrase

À la première ouverture d'Orbit sur un téléphone, cinq écrans à faire glisser présentent l'app avant l'accueil (**F11**). « Revoir la présentation », dans le profil, la relance. En plus, les éléments les plus visibles pendant une démo bougent : la liste entre en cascade, une ligne ajoutée apparaît en fondu, une ligne supprimée s'efface, une ligne mise en pause glisse vers « Abonnements en pause », le toast monte du bas, la barre de budget se remplit, et l'icône de l'onglet choisi rebondit. Avec « Réduire les animations » activé dans le téléphone, ces mouvements deviennent des fondus ou disparaissent.

Cette étape n'est pas exigée par la checklist du projet final. Elle a été faite en deux temps, le 30 novembre :

- **Première partie** (parties 1 à 9 et 11, commit `b1df304`) : la présentation, les animations vues en démo, « Réduire les animations ».
- **Deuxième partie** (partie 10) : l'écran de lancement (**F12**), natif puis animé ; le reste du catalogue (total et montants qui défilent, anneaux qui se dessinent, fond du tag actif qui glisse, feuilles en ressort, badges qui rebondissent, état vide qui tourne, fenêtres de confirmation qui zooment) ; l'écran verrouillé animé ; quatre micro-animations (champ qui tremble, planète dans le bouton, « + » à 45°, coche d'enregistrement).

Ce qui reste non fait est listé en partie 9.

---

## 1. Les notions à connaître

Déjà vus : state (guide 2.4), effet (guide 2.6), hook (guide 2.7), contexte (guide 2.8), AsyncStorage (doc 03), `Modal` (doc 12), valeur partagée et `useAnimatedStyle` (guide 3.6), `useEffectEvent` (doc 16), fonction pure et test unitaire (doc 04).

**Onboarding (présentation)**
Les quelques écrans qui expliquent une app à sa première ouverture. Analogie : la visite guidée d'un appartement avant qu'on te donne les clés.

**Défilement par pages (`pagingEnabled`)**
Une `ScrollView` horizontale qui s'arrête toujours pile sur une page entière, jamais entre deux. C'est ce qui donne l'effet « je glisse et je passe à l'écran suivant ». Chaque page fait exactement la largeur de l'écran.

**Parallaxe**
Deux couches qui glissent à des vitesses différentes. Ici, le texte suit le doigt et l'illustration le suit un peu moins vite. L'œil y lit de la profondeur. Analogie : en train, les arbres proches défilent vite, les montagnes lentement.

**Animation d'entrée et de sortie (`entering`, `exiting`)**
Une propriété qu'on pose sur un `Animated.View`. `entering` dit comment il apparaît la première fois qu'il est affiché ; `exiting`, comment il disparaît quand on le retire. Reanimated s'occupe du reste. Exemple : `entering={FadeIn}` le fait apparaître en fondu.

**Transition de mise en page (`LinearTransition`)**
Quand un élément change de place dans la liste (parce qu'un voisin est parti, ou parce qu'il passe dans la section « en pause »), il glisse jusqu'à sa nouvelle place au lieu d'y sauter.

**Interpolation (`interpolate`, `interpolateColor`)**
Une règle de trois automatique. On donne des points de départ et d'arrivée, et la fonction calcule tout ce qu'il y a entre deux. Exemple : `interpolate(0.5, [0, 1], [8, 24])` donne 16, la largeur d'un point à mi-chemin. `interpolateColor` fait la même chose avec des couleurs : à mi-chemin entre le vert et l'orange, une couleur entre les deux.

**Boucle (`withRepeat`)**
Rejoue une animation sans fin. `withRepeat(withTiming(1, { duration: 4200 }), -1)` fait aller une valeur de 0 à 1 en 4,2 secondes, puis recommence. Le `-1` veut dire « à l'infini ».

**Séquence (`withSequence`)**
Joue plusieurs animations l'une après l'autre. Pour le rebond de l'icône d'onglet : grossir, puis revenir.

**« Réduire les animations »**
Un réglage d'accessibilité du téléphone (iOS : Réglages > Accessibilité > Mouvement > Réduire les animations ; Android : Paramètres > Accessibilité > Supprimer les animations). Il sert aux personnes que les mouvements à l'écran gênent ou rendent malades. `useReducedMotion()` de Reanimated rend `true` quand il est activé.

---

## 2. Ce que l'on voit à l'écran

### La présentation

| Écran | Titre | Illustration | Boutons |
| --- | --- | --- | --- |
| 1 | « Tous tes abonnements en orbite » | carte « Ce mois-ci », carte du total qui flotte, ligne Netflix « Demain » | Suivant |
| 2 | « Ne paie plus pour rien » | essais gratuits (la barre se remplit), « Gérer ou résilier », économies | Suivant |
| 3 | « Les bons gestes » | une ligne qui glisse seule à gauche puis à droite ; un anneau qui pulse autour de la puce « Streaming » | Suivant |
| 4 | « Ne rate plus aucun prélèvement » | cloche avec un anneau pulsé ; deux notifications qui tombent du haut | « Activer les rappels », « Plus tard » |
| 5 | « Garde tes abonnements pour toi » | icône Face ID avec une ligne de scan | « Activer Face ID », « Plus tard », puis « C'est parti » |

En haut : le logo et « Passer ». Sous l'illustration : un point par écran ; celui de l'écran courant est allongé et foncé.

- **Écran 5 sauté** sur un téléphone sans Face ID ni empreinte enregistrée. Il y a alors 4 points, et l'écran 4 termine la présentation.
- **Glisser** mène de l'écran 1 jusqu'à l'écran 4, pas plus loin. À l'écran 4, il faut choisir « Activer les rappels » ou « Plus tard ». C'est le comportement de la maquette : on ne passe pas une demande d'autorisation sans y avoir répondu.
- **Écran 5** : après « Activer Face ID » (réussi), un badge dit « Face ID activé » ; après « Plus tard » ou un échec, « Tu pourras l'activer depuis le profil ». Le bouton devient « C'est parti ».
- **Notifications coupées dans les réglages** : l'écran 4 affiche « Les notifications sont coupées dans les réglages. » et son bouton devient « Ouvrir les réglages », comme la feuille du profil.
- **« Passer » et « C'est parti »** mènent à l'accueil.
- **« Revoir la présentation »** (Profil > Données) la relance, sans les écrans des autorisations déjà accordées : sans l'écran 4 si les rappels marchent déjà, sans l'écran 5 si le verrouillage est déjà en place.

### Les animations

| Où | Ce qui bouge | Durée |
| --- | --- | --- |
| Accueil, liste | les lignes entrent en cascade : fondu et montée de 8 points, 40 ms d'écart, sur les 8 premières | 250 ms chacune |
| Accueil, ajout ou « Annuler » | la ligne apparaît en fondu et montée ; ses voisines glissent pour lui faire de la place | 250 ms |
| Accueil, suppression | la ligne s'efface en fondu ; les suivantes remontent en glissant | 250 ms |
| Accueil, pause et reprise | la ligne glisse vers « Abonnements en pause » (ou en revient) | 250 ms |
| Toast | monte de 16 points depuis le bas ; s'efface en fondu | 200 ms |
| Barre de budget | se remplit jusqu'à sa valeur ; passe à l'orange en fondu quand le budget est dépassé | 600 ms |
| Barre d'onglets | l'icône de l'onglet choisi rebondit (115 %) et devient pleine (iOS) | 300 ms |

---

## 3. Les choix, et pourquoi

**Une `Modal` plutôt qu'un écran de la navigation.** La présentation est posée par-dessus l'app, comme l'écran verrouillé (doc 16). On aurait pu en faire une route Expo Router (`onboarding.tsx`). Mais il aurait fallu l'ouvrir au bon moment depuis le code (après l'inscription, au lancement, depuis le profil) et refermer correctement la pile ensuite. Avec une `Modal`, l'accueil est déjà en place dessous : fermer la présentation suffit pour y arriver.

**Une `ScrollView` par pages plutôt qu'un geste fait main.** Le défilement par pages existe tout fait dans React Native, il est natif (fluide), et il marche avec VoiceOver. Pas besoin de bibliothèque en plus.

**Les écrans 4 et 5 réutilisent l'activation du profil.** Les rappels et le verrouillage savaient déjà demander la permission, mais seulement depuis leur feuille d'explication. On a sorti ce morceau dans une fonction `enable()` que la présentation appelle aussi. Il n'y a donc qu'une seule façon d'activer les rappels, et une seule pour le verrouillage.

**La liste des écrans est figée à l'ouverture.** Sinon, dès qu'on touche « Activer les rappels », les rappels deviennent actifs, la règle « sans les autorisations déjà accordées » retire l'écran 4… et la présentation sauterait d'un écran sous tes yeux.

**Les textes des notifications de l'écran 4 viennent du cahier des charges, pas de la maquette.** La maquette montrait « Netflix demain » ; le cahier des charges (N1) dit « Netflix, c'est demain ». En cas de doute, c'est lui qui tranche. Le deuxième exemple reprend le modèle « 3 jours avant » : « Spotify revient dans 3 jours », « 11,12 € prévus jeudi. Tu l'utilises toujours ? » (11,12 € est le prix de Spotify dans les exemples).

**« Réduire les animations » : des fondus, pas des sauts.** Par défaut, quand le réglage est activé, Reanimated saute directement à la fin de chaque animation et ne joue pas les sorties (doc « Accessibility » de Reanimated). Le cahier des charges demande autre chose : « les mouvements deviennent de simples fondus ». On a donc un petit fichier, `lib/animations.ts`, qui choisit un fondu quand le réglage est activé, et marque ce fondu « à jouer quand même » (`ReduceMotion.Never`).

---

## 4. Ce qui a été fait

### 4.1 La règle des écrans : `orbit/src/lib/onboarding.ts`

Une **fonction pure** : elle reçoit l'état des rappels et du verrouillage, et rend la liste des écrans à montrer. Pure, donc testable sans téléphone.

```ts
export const ONBOARDING_KEY = 'orbit.onboardingSeen';

export type OnboardingStep = 'overview' | 'savings' | 'gestures' | 'reminders' | 'lock';

// Les écrans d'autorisation déjà accordée ne sont pas remontrés (F11, « Revoir la présentation ») ;
// celui du verrouillage est sauté sur un téléphone sans biométrie.
export function onboardingSteps(state: { remindersActive: boolean; lockAvailable: boolean; lockEnabled: boolean }): OnboardingStep[] {
  const steps: OnboardingStep[] = ['overview', 'savings', 'gestures'];
  if (!state.remindersActive) steps.push('reminders');
  if (state.lockAvailable && !state.lockEnabled) steps.push('lock');
  return steps;
}
```

- `ONBOARDING_KEY` : le nom de la case, dans AsyncStorage, qui retient « présentation déjà vue ». Il commence par `orbit.` comme les autres préférences : la suppression du compte l'efface donc avec elles (doc 17).
- `type OnboardingStep = 'overview' | …` : un type qui n'accepte que ces cinq mots. Le `|` se lit « ou ». Une faute de frappe (`'reminder'` sans s) serait refusée par `tsc`.
- On part des trois écrans toujours montrés, puis `steps.push(…)` ajoute à la fin de la liste l'écran des rappels s'ils ne marchent pas encore, et celui du verrouillage si le téléphone a la biométrie et que le verrouillage n'est pas déjà en place.

Exemple : un téléphone sans Face ID, rappels pas encore activés → `['overview', 'savings', 'gestures', 'reminders']`, 4 écrans.

```ts
// Glisser mène jusqu'au premier écran d'autorisation, pas au-delà : il faut y répondre par un bouton.
export function lastSwipeableIndex(steps: OnboardingStep[], current: number): number {
  const firstPermission = steps.findIndex((step) => step === 'reminders' || step === 'lock');
  const limit = firstPermission === -1 ? steps.length - 1 : firstPermission;
  return Math.max(limit, current);
}
```

- Les écrans sont numérotés à partir de 0 : l'écran 4 a le numéro 3.
- `findIndex` cherche le numéro du premier écran d'autorisation ; il rend `-1` s'il n'y en a pas.
- `Math.max(limit, current)` : le plus grand des deux. Si tu es déjà plus loin (à l'écran 5 après un bouton), la limite te suit.

Exemple : 5 écrans, tu es sur l'écran 1 (numéro 0) → on peut glisser jusqu'au numéro 3 (l'écran 4). Tu touches « Plus tard » à l'écran 4, tu passes au numéro 4 → la limite devient 4.

### 4.2 Activer depuis la présentation : `use-reminders.tsx` et `use-lock.tsx`

Dans `use-reminders.tsx`, l'ancienne fonction `accept` (le bouton de la feuille) a été coupée en deux :

```tsx
async function enable() {
  if (permission.blocked) {
    Linking.openSettings();
    return;
  }
  const next = await requestNotificationPermission();
  setPermission(next);
  if (next.granted) saveSettings({ ...settings, enabled: true });
}

function accept() {
  setSheetVisible(false);
  enable();
}
```

`enable` fait le vrai travail (demander la permission, allumer les rappels) ; `accept` ferme la feuille puis l'appelle. `enable` est ajoutée à ce que le contexte partage, pour que la présentation puisse l'appeler.

Même découpage dans `use-lock.tsx`, avec une différence : `enable` rend `true` ou `false`, pour que l'écran 5 sache quoi afficher.

```tsx
// L'activation demande une première authentification réussie.
async function enable(): Promise<boolean> {
  const success = await authenticate();
  if (success) save(true);
  return success;
}
```

`Promise<boolean>` : « une réponse oui / non, qui arrivera plus tard » (après Face ID).

### 4.3 Montrer la présentation : `orbit/src/hooks/use-onboarding.tsx`

Un **contexte** (comme le verrouillage) posé dans `(app)/_layout.tsx`, à l'intérieur des rappels et du verrouillage, dont il a besoin.

```tsx
function open() {
  setSteps(onboardingSteps({ remindersActive: reminders.active, lockAvailable: lock.available, lockEnabled: lock.enabled }));
}

const openFirstTime = useEffectEvent(open);

// Vue une fois par téléphone : après l'inscription, ou à la première connexion sur ce téléphone.
useEffect(() => {
  AsyncStorage.getItem(ONBOARDING_KEY)
    .catch(() => null)
    .then((seen) => {
      if (seen !== 'true') openFirstTime();
      setIsLoaded(true);
    });
}, []);
```

- `steps` (state) : la liste des écrans de la présentation ouverte, ou `null` quand elle est fermée. Calculée **une fois**, à l'ouverture (partie 3).
- L'effet, avec `[]` à la fin, ne tourne qu'une fois, à l'arrivée dans l'app connectée. Il lit la case `orbit.onboardingSeen`. Si elle ne vaut pas `'true'`, la présentation s'ouvre.
- `.catch(() => null)` : si la lecture échoue, on fait comme si la case était vide, et on montre la présentation. Mieux vaut la montrer une fois de trop que jamais.
- `useEffectEvent` : permet d'appeler `open`, qui lit l'état des rappels et du verrouillage, depuis un effet qui ne tourne qu'une fois (doc 16).
- **Après l'inscription** : Supabase ouvre une session, l'app connectée se dessine, la case est vide → présentation. **Connexion sur un téléphone qui l'a déjà montrée** : la case vaut `'true'` → pas de présentation. C'est le « vue une fois par téléphone » du cahier des charges.

```tsx
// « Passer » et « C'est parti » mènent à l'accueil, même quand la présentation a été relancée du profil.
function finish() {
  setSteps(null);
  AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  router.navigate('/');
}
```

`router.navigate('/')` : va à l'onglet Abonnements. Depuis le profil, c'est nécessaire ; au premier lancement, on y est déjà et rien ne bouge.

```tsx
<Modal visible={steps !== null} animationType="fade" onRequestClose={finish} statusBarTranslucent navigationBarTranslucent>
  {steps ? <Onboarding steps={steps} onFinish={finish} /> : null}
</Modal>
```

- `visible={steps !== null}` : la `Modal` est affichée tant qu'une liste d'écrans est ouverte.
- `animationType="fade"` : elle apparaît en fondu.
- `onRequestClose={finish}` : le bouton retour d'Android vaut « Passer ».

Enfin, dans le profil, la ligne qui ne faisait rien depuis l'étape 14 est branchée :

```tsx
<ActionRow
  icon={{ ios: 'play.rectangle', android: 'slideshow', web: 'slideshow' }}
  label="Revoir la présentation"
  onPress={onboarding.replay}
/>
```

### 4.4 Les écrans : `orbit/src/components/onboarding.tsx`

**La mémoire du composant**

```tsx
const [index, setIndex] = useState(0);
// Réponse donnée à l'écran 5 : il affiche alors le résultat et « C'est parti ».
const [lockChoice, setLockChoice] = useState<'on' | 'later' | null>(null);
const scrollRef = useRef<Animated.ScrollView>(null);
const scrollX = useSharedValue(0);
const onScroll = useAnimatedScrollHandler((event) => {
  scrollX.value = event.contentOffset.x;
});
```

- `index` : le numéro de l'écran affiché.
- `scrollRef` : une poignée sur la `ScrollView`, pour la faire défiler depuis le code (« Suivant »).
- `scrollX` : une **valeur partagée** (guide 3.6) qui contient, à chaque image, de combien de points on a glissé. `useAnimatedScrollHandler` la met à jour sur le fil d'interface, sans repasser par React : les points et la parallaxe suivent le doigt sans saccade.

**Le défilement par pages**

```tsx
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
```

- `horizontal` + `pagingEnabled` : défilement de gauche à droite, page par page.
- `bounces={false}` : pas de rebond élastique au bout.
- `scrollEventThrottle={16}` : un message de position toutes les 16 ms, soit 60 fois par seconde.
- `onMomentumScrollEnd` : quand le glissement s'arrête, on calcule le numéro de la page. Exemple : écran de 402 points de large, arrêté à 804 points → 804 ÷ 402 = 2, l'écran 3.
- `onContentSizeChange` : la taille du contenu change quand un écran est ajouté (l'écran 5, après un bouton de l'écran 4). On attend qu'il existe pour s'y rendre.

Seuls les écrans « atteignables » sont dans la `ScrollView` :

```tsx
const pages = steps.slice(0, lastSwipeableIndex(steps, index) + 1);
```

`slice(0, 4)` garde les 4 premiers éléments. Comme l'écran 5 n'existe pas encore dans le défilement, on ne peut pas y glisser. Les **points**, eux, sont dessinés pour tous les écrans : tu sais qu'il en reste un.

**Les boutons**

```tsx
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
```

- Écran 4 : on demande la permission (la fenêtre du système apparaît), on **attend** la réponse (`await`), puis on passe à la suite, quelle que soit la réponse.
- Écran 5 : on lance Face ID, on attend ; réussi → `'on'`, sinon `'later'`. Le `? :` se lit « si … alors … sinon … ». L'écran affiche alors le badge et « C'est parti ».
- Sinon : écran suivant, ou fin au dernier.

Le libellé du bouton se choisit de la même façon (`primaryLabel`) : « Activer les rappels » (ou « Ouvrir les réglages »), « Activer Face ID » (« Activer l'empreinte » sur Android), « C'est parti » au dernier écran, « Suivant » ailleurs.

**Les points qui s'allongent**

```tsx
const style = useAnimatedStyle(() => {
  const progress = interpolate(scrollX.value / width, [index - 1, index, index + 1], [0, 1, 0], Extrapolation.CLAMP);
  return {
    width: size.dotWidth + (size.dotActive - size.dotWidth) * progress,
    backgroundColor: interpolateColor(progress, [0, 1], [colors.lineStrong, colors.ink]),
  };
});
```

- `scrollX.value / width` : la page où l'on est, avec des décimales pendant le glissement (1,5 = à mi-chemin entre les écrans 2 et 3).
- `interpolate(…, [index - 1, index, index + 1], [0, 1, 0])` : pour le point n° 2, `progress` vaut 1 quand on est pile sur l'écran 2, et descend à 0 quand on s'éloigne d'une page. `Extrapolation.CLAMP` empêche de sortir de 0 à 1.
- Largeur : 8 + (24 − 8) × `progress`. Au repos, 8 points ; pile sur l'écran, 24 ; à mi-chemin, 16.
- `interpolateColor` : le point passe du gris (`lineStrong`) au foncé (`ink`) en même temps.

**La parallaxe**

```tsx
const style = useAnimatedStyle(() => ({
  transform: [{ translateX: reduced ? 0 : (scrollX.value - index * width) * 0.3 }],
}));
```

Quand on glisse de 100 points, la page entière part de 100 points, mais l'illustration est repoussée de 30 points dans l'autre sens : elle n'a bougé que de 70. Elle semble plus loin. Chaque page coupe ce qui dépasse (`overflow: 'hidden'`), sinon l'illustration de l'écran 2 débordait sur l'écran 1 (vu dans le simulateur).

**Les illustrations qui bougent en boucle**

```tsx
// Valeur qui va de 0 à 1 en boucle ; immobile à 0 avec « Réduire les animations ».
function useLoop(duration: number, reduced: boolean) {
  const progress = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    progress.value = withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }), -1, false);
    return () => cancelAnimation(progress);
  }, [duration, reduced, progress]);
  return progress;
}
```

Un petit hook maison, utilisé par quatre illustrations. `return () => cancelAnimation(progress)` arrête la boucle quand la présentation se ferme.

Exemple, la ligne de l'écran 3 qui glisse :

```tsx
translateX: interpolate(
  swipe.value,
  [0, 0.08, 0.22, 0.38, 0.5, 0.58, 0.72, 0.88, 1],
  [0, 0, -distance, -distance, 0, 0, distance, distance, 0],
),
```

Sur 4,2 secondes (`motion.demoSwipe`) : immobile, puis à gauche de 96 points (on voit « Supprimer »), retour, puis à droite (on voit « Pause »), retour. Les deux listes se lisent en colonnes : à 22 % du temps, la ligne est à -96 points. Ce sont les étapes exactes de l'animation CSS de la maquette.

Les autres : la carte du total flotte de 6 points en 5 s (écran 1), la barre de l'essai se remplit en 1,2 s quand on arrive sur l'écran 2, l'anneau pulse autour de la puce (1,6 s) et de la cloche (2,4 s), les deux notifications tombent à 300 puis 900 ms (écran 4, seulement quand on y est, pour qu'on les voie tomber), la ligne de scan parcourt l'icône Face ID (1,8 s).

### 4.5 Les animations d'entrée : `orbit/src/lib/animations.ts`

```ts
export function fadeIn(duration: number) {
  return FadeIn.duration(duration).reduceMotion(ReduceMotion.Never);
}

export function fadeOut(duration: number) {
  return FadeOut.duration(duration).reduceMotion(ReduceMotion.Never);
}

// Fondu et montée (8 points par défaut), après un délai : cascade de la liste, éléments de la présentation.
export function riseIn(reduced: boolean, duration: number, delay = 0, distance: number = motion.riseDistance) {
  if (reduced) return fadeIn(duration);
  return FadeInDown.duration(duration).delay(delay).withInitialValues({ transform: [{ translateY: distance }] });
}

// Une ligne qui change de place (pause, reprise, suppression d'une voisine) glisse vers la nouvelle.
export function rowLayout(reduced: boolean) {
  return reduced ? undefined : LinearTransition.duration(motion.row);
}
```

- `FadeIn.duration(250)` : un fondu de 250 ms. Les points enchaînés (`.duration(…).delay(…)`) ajoutent chacun un réglage.
- `.reduceMotion(ReduceMotion.Never)` : « joue ce fondu même avec Réduire les animations ». Un fondu ne fait rien bouger : il est permis.
- `FadeInDown` : fondu plus montée. Par défaut, il part de 25 points plus bas ; `withInitialValues({ transform: [{ translateY: 8 }] })` le fait partir de 8 points, comme le demande le cahier des charges.
- `distance` négative (-24) : l'élément part d'au-dessus et descend. C'est ainsi que tombent les notifications de l'écran 4.
- `rowLayout` rend `undefined` (« rien ») avec le réglage : la ligne change de place sans glisser.

### 4.6 La liste de l'accueil : `(app)/(tabs)/index.tsx`

`FlatList` devient `Animated.FlatList`, et chaque ligne est entourée d'un `Animated.View` :

```tsx
<Animated.FlatList
  data={items}
  keyExtractor={(item) => (item.kind === 'row' ? item.subscription.id : 'paused-header')}
  // Une ligne mise en pause glisse vers « Abonnements en pause » ; les voisines d'une ligne
  // ajoutée ou supprimée se décalent en glissant.
  itemLayoutAnimation={rowLayout(reduced)}
  renderItem={({ item, index }) => (
    // Cascade : fondu et montée de 8 points, 40 ms d'écart, sur les 8 premières lignes. Une ligne
    // ajoutée (ou rendue par « Annuler ») entre de la même façon ; une ligne supprimée s'efface.
    <Animated.View
      entering={riseIn(reduced, motion.row, index < motion.rowStaggerMax ? index * motion.rowStagger : 0)}
      exiting={fadeOut(motion.row)}>
```

- `itemLayoutAnimation` : la propriété d'`Animated.FlatList` qui applique `LinearTransition` à chaque ligne (doc « List Layout Animations » de Reanimated). Elle exige une clé unique par ligne : c'est le rôle de `keyExtractor`, qui rend l'identifiant de l'abonnement.
- **Pourquoi la pause glisse** : une ligne mise en pause garde sa clé, mais passe sous « Abonnements en pause ». Reanimated voit la même ligne à une autre place, et la fait glisser.
- **La cascade** : `index` est la place de la ligne. Ligne 0 → délai 0 ; ligne 3 → 3 × 40 = 120 ms ; à partir de la 9ᵉ (index 8) → pas de délai. Les entrées ne jouent qu'à la première apparition d'une ligne : revenir sur l'onglet ou tirer pour recharger ne relance pas la cascade.
- **« Annuler »** recrée l'abonnement : sa ligne réapparaît avec la même entrée.

### 4.7 Le toast, la barre de budget, les onglets

**Toast** (`components/toast.tsx`) : la carte devient un `Animated.View` avec `entering={riseIn(reduced, motion.toastIn, 0, 16)}` et `exiting={fadeOut(motion.toastIn)}`. La fine barre des 5 secondes reçoit `reduceMotion: ReduceMotion.Never` : elle montre le temps qui reste pour « Annuler ». Sans ça, avec « Réduire les animations », Reanimated la viderait d'un coup, et l'information disparaîtrait.

**Barre de budget** (`components/total-card.tsx`) :

```tsx
const fill = useSharedValue(0);
const overProgress = useSharedValue(over ? 1 : 0);
useEffect(() => {
  fill.value = withTiming(fillTarget, { duration: motion.budgetBar, easing: Easing.out(Easing.cubic) });
}, [fill, fillTarget]);
useEffect(() => {
  overProgress.value = withTiming(over ? 1 : 0, { duration: motion.budgetBar, reduceMotion: ReduceMotion.Never });
}, [overProgress, over]);
const fillStyle = useAnimatedStyle(() => ({
  width: `${fill.value}%`,
  backgroundColor: interpolateColor(overProgress.value, [0, 1], [colors.lime, colors.warningOnNight]),
}));
```

- `fill` part de 0 et va jusqu'au pourcentage du budget en 600 ms. `Easing.out(Easing.cubic)` : rapide au début, qui ralentit à la fin.
- `` `${fill.value}%` `` : un texte fabriqué avec la valeur, par exemple `"67.6%"`.
- `overProgress` : 0 sous le budget, 1 au-dessus. La couleur passe du vert à l'orange en fondu. Elle démarre à la bonne valeur : à l'ouverture, une barre déjà dépassée est orange tout de suite, sans fondu.
- Exemple : budget 100 €, total 67,58 € → la barre se remplit jusqu'à 67,58 %. Tu ajoutes un abonnement à 40 € → total 107,58 € → la barre file jusqu'à 100 % et vire à l'orange ; le texte dit « 7,58 € au-dessus de ton budget ».

**Onglets** (`components/tab-bar.tsx`) : un nouveau composant `TabIcon`. Quand son onglet devient actif, l'icône grossit à 115 % puis revient (`withSequence`, 150 + 150 ms). Sur iOS, l'icône active prend sa version pleine (`person.fill` au lieu de `person`). Les symboles Material d'Android n'ont pas de version pleine sous un autre nom : l'icône y reste la même, seule sa couleur change, comme avant.

### 4.8 « Réduire les animations » sur ce qui existait déjà

- **Feuilles** des rappels, du verrouillage et des tags (`permission-sheet.tsx`, `tag-sheet.tsx`) : elles apparaissent en fondu au lieu de monter. Depuis la deuxième partie, c'est `useSheetMotion` qui s'en charge (10.5).
- **Aide au geste** (`swipeable-row.tsx`) : la ligne qui s'entrouvre seule au premier abonnement ne bouge pas. Le geste reste expliqué par l'écran 3 de la présentation (une image fixe dans ce cas), et les actions passent aussi par VoiceOver et TalkBack.
- **Le formulaire** monte avec la présentation `modal` d'iOS et d'Android : c'est le système qui le dessine, et il respecte lui-même le réglage.

### 4.9 Les valeurs ajoutées à `theme.ts`

Pour respecter la règle « aucune valeur visuelle hors de `theme.ts` » : `type.titleXl` (titres de la présentation, 30 points), `size.onboardingArt` (344, la zone des illustrations), `size.onboardingButton` (60), `size.dot`, `size.dotWidth` et `size.dotActive` (6 de haut, 8 et 24 de large), et dans `motion` : `onboardingStagger`, `onboardingDelay`, `demoSwipeDistance` (96), `floatDistance` (6), `nextNudge` (3, la flèche de « Suivant » qui avance quand on appuie), `tabPop` et `tabPopScale`, `riseDistance` (8). Les autres durées étaient déjà prévues depuis l'étape 01.

---

## 5. Règles appliquées

| Règle (cahier des charges) | Où |
| --- | --- |
| Présentation vue une fois par téléphone | case `orbit.onboardingSeen` (4.3) |
| Écran 5 sauté sans biométrie | `onboardingSteps` (4.1) |
| « Revoir » sans les autorisations déjà accordées | `onboardingSteps` (4.1) |
| « Plus tard » ne déclenche pas la fenêtre système | `onLater` passe à la suite sans rien demander |
| Interactions 150 à 300 ms, apparitions 700 ms au plus | durées de `motion` (4.9) |
| Aucune animation n'empêche d'agir | entrées et transitions de Reanimated : on peut toucher pendant qu'elles jouent |
| Réduire les animations : fondus, boucles arrêtées | `riseIn`, `rowLayout`, `useLoop`, feuilles (4.5, 4.8) |
| Écran 3 en image fixe avec Réduire les animations | `useLoop` ne démarre pas (4.4) |

---

## 6. Les tests

`orbit/__tests__/onboarding-test.ts` vérifie les deux fonctions pures, 6 cas :

- un téléphone neuf avec biométrie : les cinq écrans ;
- sans biométrie : l'écran 5 sauté ;
- tout déjà accordé : seulement les trois premiers écrans ;
- le glissement s'arrête à l'écran 4 ; il s'ouvre jusqu'à l'écran 5 une fois l'écran 4 passé ; sans écran d'autorisation, il va jusqu'au bout.

Les animations elles-mêmes ne se testent pas avec `npm test` (pas d'écran) : elles se vérifient à l'œil, partie 8.

`npx tsc --noEmit`, `npx expo lint` et `npm test` (159 tests, dont ces 6) passent.

---

## 7. Configuration à faire toi-même

### 7.1 Faut-il un nouveau build ?

**Oui, depuis la deuxième partie.** Le splash natif est réglé dans `app.json`, et ce réglage n'est lu qu'à la fabrication de l'app (le « build ») : relancer Metro ne suffit pas. Aucune bibliothèque n'a été ajoutée.

Le build iOS de développement du simulateur a été refait le 30 novembre. Pour Android, et pour le refaire toi-même :

1. Depuis `Orbit/orbit/`, régénère les dossiers natifs à partir de `app.json` (ils sont ignorés par git, on peut les refaire sans risque) :

```bash
npx expo prebuild --platform ios
npx expo prebuild --platform android
```

2. Compile et installe, Metro restant lancé à côté sur le port 8082 :

```bash
npx expo start --port 8082 --dev-client
npx expo run:ios --no-bundler
npx expo run:android --no-bundler
```

**Piège** : la doc d'Expo prévient que les builds de développement ne reproduisent pas tout le splash, et qu'iOS garde parfois l'ancien en mémoire. Si tu vois encore l'ancien rond bleu, supprime l'app du simulateur (appui long sur l'icône > Supprimer l'app) puis relance `npx expo run:ios --no-bundler`. Le rendu qui compte se juge sur un build Release (étape 22).

Les builds Release (Android de l'étape 18, iPhone 13) contiennent l'ancien code : ils seront refaits à l'étape 22.

### 7.2 Revoir la présentation sur un téléphone qui l'a déjà vue

Profil > Données > « Revoir la présentation ». Pour la revoir **comme une première fois** (avec les écrans 4 et 5) : supprimer l'app du téléphone et la réinstaller, ou supprimer le compte.

### 7.3 Activer « Réduire les animations »

- iPhone et simulateur iOS : Réglages > Accessibilité > Mouvement > Réduire les animations.
- Android : Paramètres > Accessibilité > Couleur et mouvement (ou « Effets visuels ») > Supprimer les animations.

**Piège** : `useReducedMotion` lit le réglage **au lancement de l'app** (doc de Reanimated). Après l'avoir changé, ferme complètement Orbit (balayer l'app vers le haut dans le sélecteur d'apps) et rouvre-la.

---

## 8. Vérifier que ça marche

### 8.1 Ce qui a été vérifié dans le simulateur iOS (iPhone 18 Pro, iOS 27, 30 nov.)

- Au lancement, la présentation s'ouvre par-dessus l'accueil, avec 4 points : le simulateur n'a pas de Face ID enregistré, donc pas d'écran 5. Conforme.
- Les écrans 1 à 4 s'affichent comme la maquette (captures prises en ouvrant la présentation directement sur chaque écran, code remis ensuite). L'écran 3 a été capturé en plein glissement de la ligne de démonstration.
- Face ID enregistré (menu Features > Face ID > Enrolled) : 5 points, l'écran 5 s'affiche avec « Activer Face ID ». Réglage remis ensuite sur « non enregistré ».
- Deux défauts trouvés et corrigés : l'illustration de l'écran 2 débordait sur l'écran 1 (parallaxe, corrigé par `overflow: 'hidden'`) ; une ombre sur une carte animée de l'écran 4 provoquait un avertissement jaune de développement qui cachait « Plus tard » (ombre retirée, la carte a un contour comme dans la maquette).
- L'accueil s'affiche avec la liste animée et l'icône pleine de l'onglet actif.

Ce qui **n'a pas** été vérifié par moi, parce qu'il faut toucher l'écran : les parcours ci-dessous. Ils sont à faire par toi.

### 8.2 Les manipulations à faire (simulateur iOS)

1. Lance Metro (7.1) et ouvre Orbit. **Attendu** : la présentation s'affiche en fondu, 4 points.
2. Glisse vers la gauche. **Attendu** : l'écran 2 arrive, l'illustration glisse un peu moins vite que le texte, le 2ᵉ point s'allonge en suivant ton doigt ; la barre « Tes essais gratuits » se remplit.
3. Touche « Suivant ». **Attendu** : écran 3, la ligne « Box internet » glisse seule à gauche puis à droite ; un anneau pulse autour de « Streaming ».
4. Glisse jusqu'à l'écran 4. **Attendu** : deux notifications tombent du haut, l'une après l'autre. Essaie de glisser plus loin : **rien ne se passe**.
5. Touche « Activer les rappels ». **Attendu** : la fenêtre du système « Orbit souhaite vous envoyer des notifications ». Réponds. **Attendu** : la présentation se ferme sur l'accueil (c'était le dernier écran).
6. Profil > « Revoir la présentation ». **Attendu** : 3 points seulement si tu as autorisé les notifications ; au dernier écran, « C'est parti » ramène à l'onglet Abonnements.
7. Accueil, « Essayer avec des exemples » (ou un compte vide puis les exemples). **Attendu** : les lignes entrent l'une après l'autre.
8. Glisse une ligne vers la droite, « Pause ». **Attendu** : elle glisse jusqu'à « Abonnements en pause » ; les autres remontent ; le toast monte du bas.
9. Supprime une ligne puis touche « Annuler ». **Attendu** : la ligne s'efface, les suivantes remontent ; puis elle réapparaît à sa place.
10. Profil : mets un budget de 50. Reviens sur l'accueil. **Attendu** : la barre se remplit et passe à l'orange.
11. Change d'onglet. **Attendu** : l'icône rebondit et devient pleine.
12. Active « Réduire les animations » (7.3), ferme et rouvre Orbit, Profil > « Revoir la présentation ». **Attendu** : l'écran 3 est une image fixe, pas de parallaxe, les points changent sans glisser. Sur l'accueil : les lignes apparaissent en fondu sans monter, la pause fait changer la ligne de place sans glisser, les feuilles apparaissent en fondu.

### 8.3 À vérifier à l'étape 22 (vrai téléphone)

- **Écran 5 avec Face ID** sur l'iPhone : « Activer Face ID », Face ID réussi → « Face ID activé » ; annulé → « Tu pourras l'activer depuis le profil ».
- **Android** : présentation avec l'empreinte (« Activer l'empreinte »), retour arrière = « Passer », fluidité des animations sur un téléphone d'entrée de gamme, liseré des panneaux de glissement toujours absent avec les lignes animées.
- **« Réduire les animations »** sur l'iPhone et sur Android (« Supprimer les animations »).
- **Présentation après une vraie inscription** (pas seulement au premier lancement de ce build).
- **Verrouillage pendant la présentation relancée** : partir plus de 30 s en arrière-plan avec le verrouillage activé ; l'écran verrouillé doit passer par-dessus la présentation.

---

## 9. Ce qui reste à surveiller, et ce qui n'est pas fait

**Limites connues**

- La cascade d'entrée des éléments n'est visible que sur l'écran 1 : les autres écrans sont déjà dessinés hors de la vue au démarrage, leur entrée est jouée sans qu'on la voie. Exception volontaire : les notifications de l'écran 4 n'apparaissent qu'à l'arrivée sur cet écran.
- Les boucles des illustrations tournent sur tous les écrans de la présentation, même ceux qu'on ne voit pas. Sans effet visible sur le simulateur ; à surveiller sur un Android d'entrée de gamme.
- Changer « Réduire les animations » demande de relancer l'app (7.3).
- Le premier onglet rebondit aussi à l'arrivée sur l'accueil, puisqu'il devient actif à ce moment.

**Non fait, hors checklist** (non coché dans la roadmap)

Micro-animations écran par écran, sauf les cinq faites (flèche de « Suivant », champ qui tremble, planète dans le bouton, « + » à 45°, coche d'enregistrement) :

- Connexion : l'œil du mot de passe en fondu croisé.
- Verrouillage : le cadenas qui s'ouvre au déverrouillage, et qui tremble en cas d'échec.
- Accueil : planète comme indicateur de « tirer pour recharger », reflet sur les lignes squelettes, nouvelle ligne surlignée 1 s, grand titre qui se réduit au défilement, champ de recherche qui s'élargit, ligne d'économies qui défile et se teinte de vert.
- Formulaire : initiale → logo en fondu croisé, puce « Populaires » qui grossit, libellé de la date en fondu croisé, « Ton total passera à… » qui défile.
- Tag : rond de couleur qui grossit, puce supprimée qui rétrécit.
- Détail : icône de 90 à 100 %, bandeau « En pause » qui se déplie, icône pause / lecture en fondu croisé.
- Statistiques : points du calendrier en cascade. Profil : couleurs du thème en fondu, part du budget qui défile.
- Feuilles d'autorisation : cloche qui se balance, cadenas qui se ferme.

**Limites de la deuxième partie**

- Le splash animé suit le thème du **téléphone**, comme le splash natif, et non le choix fait dans le profil. Sinon le fond changerait de couleur d'un coup entre les deux.
- Le badge ne rebondit qu'une fois par jour **tant que l'app reste ouverte** : le jour du dernier rebond est gardé en mémoire, pas sur le téléphone. Fermée puis rouverte le même jour, l'app le refait rebondir.
- Un anneau ne se dessine qu'à sa première apparition. S'il change ensuite (un abonnement ajouté), ses segments prennent directement leur nouvelle taille.
- Le satellite en ellipse n'existe que dans les styles de la maquette (`orb-x`, `orb-y`), pas dans ses écrans. Il a été placé d'après le cahier des charges : un petit point foncé qui tourne autour du logo, ±42 de large et ±17 de haut, sur un logo de 100.

---

## 10. Deuxième partie : le lancement, le reste du catalogue, le verrouillage et les micro-animations

### 10.1 Les notions en plus

**Splash natif et splash animé**
Le **splash natif** est une image fixe que le téléphone affiche tout seul pendant que l'app démarre, avant même que notre code tourne. Il est fabriqué à partir d'`app.json`, au moment du build. Le **splash animé** est un écran de notre code, dessiné exactement pareil, qui prend le relais et bouge. Analogie : le rideau de théâtre peint (natif), puis le même rideau qui s'ouvre (animé).

**`requestAnimationFrame`**
Une fonction de base de React Native : « appelle cette fonction juste avant la prochaine image de l'écran ». En la rappelant à chaque image, on fait défiler un nombre 60 fois par seconde.

**Ressort (`withSpring`)**
Une animation qui imite un ressort : elle dépasse un peu sa cible puis revient. `dampingRatio` règle l'amortissement : 1 = pas de dépassement, 0,8 = un léger rebond.

**`set` et `get`**
Deux façons d'écrire et de lire une valeur partagée, équivalentes à `.value = …` et `.value`. Le React Compiler du projet refuse qu'une fonction modifie `.value` d'une valeur déjà utilisée par un effet ; il accepte `set` (c'est la forme prévue par les types de Reanimated 4).

### 10.2 Le splash natif : `orbit/app.json`

```json
[
  "expo-splash-screen",
  {
    "backgroundColor": "#f5f3ee",
    "image": "./assets/images/splash-icon-light.png",
    "imageWidth": 128,
    "dark": {
      "backgroundColor": "#0f1014",
      "image": "./assets/images/splash-icon-dark.png"
    }
  }
]
```

- `backgroundColor` : le fond, la couleur `surface` du thème clair. `dark` : la même chose quand le téléphone est en mode sombre. Avant, c'était le bleu `#208AEF` du modèle Expo.
- `image` : le logo d'Orbit, en PNG de 1024 × 1024 à fond transparent (recommandation de la doc d'Expo). Les deux images ont été dessinées à partir du SVG de la maquette ; en sombre, l'anneau est clair.
- `imageWidth: 128` : la taille du logo de la maquette, en points.
- `app.json` ne peut pas lire `theme.ts` : c'est le seul endroit où ces deux couleurs sont recopiées.

L'ancienne image `splash-icon.png` du modèle Expo est supprimée.

### 10.3 Le relais : `orbit/src/hooks/use-splash.tsx`

`SplashProvider` entoure toute l'app, dans le cadre racine (`app/_layout.tsx`). Il suit trois phases : `'playing'` (le splash tourne), `'exiting'` (il s'efface), `'done'` (il a disparu).

```tsx
// Heure du démarrage du code de l'app : les 3,4 s du splash se comptent à partir d'elle.
const launchedAt = Date.now();
```

Cette ligne est hors de toute fonction : elle s'exécute une seule fois, quand le fichier est chargé, donc au démarrage du code.

```tsx
useEffect(() => {
  const timeout = setTimeout(() => setPhase((current) => (current === 'playing' ? 'exiting' : current)), motion.splashMax);
  return () => clearTimeout(timeout);
}, []);

useEffect(() => {
  if (!ready) return;
  const wait = Math.max(0, motion.splashExitAt - (Date.now() - launchedAt));
  const timeout = setTimeout(() => setPhase((current) => (current === 'playing' ? 'exiting' : current)), wait);
  return () => clearTimeout(timeout);
}, [ready]);
```

- Premier effet : quoi qu'il arrive, sortie à 8 s (`splashMax`).
- Second effet : quand l'app est prête (`ready` : session, thème, polices), on attend ce qui manque pour atteindre 3,4 s. Exemple : prête à 1,2 s → on attend 3 400 − 1 200 = 2 200 ms. Prête à 5 s → `Math.max(0, …)` donne 0, sortie tout de suite.
- `current === 'playing' ? 'exiting' : current` : on ne passe à la sortie qu'une fois, même si les deux minuteurs sonnent.

```tsx
<SplashContext value={playing}>
  {/* Cachée aux lecteurs d'écran (et aux tests Maestro) tant que le splash la recouvre. */}
  <View style={styles.app} aria-hidden={playing}>
    {children}
  </View>
  {phase !== 'done' ? (
    <AnimatedSplash showTexts={fontsLoaded} exiting={phase === 'exiting'} onLayout={hideNative} onExited={finish} />
  ) : null}
</SplashContext>
```

- L'app se dessine **dessous** pendant le splash : la session est reprise, les abonnements se chargent, les rappels se reprogramment (F12, point 3).
- `aria-hidden={playing}` : VoiceOver ne lit pas l'app cachée. Le test Maestro, qui voit l'écran comme VoiceOver, attend donc la fin du splash pour trouver « Se connecter ».
- `onLayout={hideNative}` : dès que le splash animé est dessiné, on retire le splash natif (`SplashScreen.hide()`). Comme ils sont identiques, on ne voit pas de saut.

**Les fenêtres qui attendent.** L'écran verrouillé, la présentation et la feuille des rappels sont des `Modal`, qui passent au-dessus de tout, splash compris. Elles lisent `useSplashPlaying()` et ne s'affichent qu'après :

```tsx
<Modal visible={locked && !splashPlaying} animationType="none" …>
```

Face ID, qui se lance tout seul, attend aussi (`promptOnce` ne fait rien tant que `splashPlaying` est vrai). Et la présentation attend en plus le déverrouillage :

```tsx
<Modal visible={steps !== null && !splashPlaying && !lock.locked} animationType="fade" …>
```

Sans ça, les deux fenêtres s'ouvraient ensemble à la fin du splash, et la présentation passait **par-dessus** l'écran verrouillé, en montrant l'app sans Face ID. Trouvé dans le simulateur, corrigé.

### 10.4 Le splash animé : `orbit/src/components/animated-splash.tsx`

Le logo est le seul élément centré : il tombe pile à la place de celui du splash natif. « Orbit » et « Tous tes abonnements, en un coup d'œil. » (textes de la maquette) sont posés en dessous, à partir du centre de l'écran, sans le décaler. Ils apparaissent en fondu dès que les polices sont chargées : le splash natif n'a que le logo.

**La planète** : une vue de la taille du logo, qui contient la planète posée sur l'anneau, tourne tout entière autour de son centre.

```tsx
const planetStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
```

`turn` va de 0 à 1 en 4 s, en boucle : 0,25 → 90°, un quart de tour.

**Le satellite** décrit une ellipse :

```tsx
const angle = satellite.value * 2 * Math.PI;
return {
  transform: [
    { translateX: Math.cos(angle) * motion.splashSatelliteX * SCALE },
    { translateY: Math.sin(angle) * motion.splashSatelliteY * SCALE },
  ],
};
```

Un cercle se trace avec le cosinus (gauche-droite) et le sinus (haut-bas) d'un angle qui tourne. Avec la même amplitude, on obtient un cercle ; avec 42 de large et 17 de haut, une ellipse aplatie, comme une orbite vue de biais. Un tour en 1,6 s.

**La sortie** : en 300 ms, l'opacité passe de 1 à 0 et le logo rétrécit à 92 % (maquette). Le fondu est marqué `ReduceMotion.Never` : avec « Réduire les animations », la planète et le satellite restent immobiles, mais le fondu de sortie est joué (F12).

Le splash suit le thème du **téléphone** (`useColorScheme`), comme le splash natif.

### 10.5 Le reste du catalogue

**Les montants qui défilent** (`hooks/use-count-up.ts`) :

```ts
let frame = requestAnimationFrame(function step() {
  const progress = Math.min(1, (Date.now() - startedAt) / duration);
  const eased = 1 - (1 - progress) ** 3;
  current.current = from + (target - from) * eased;
  setShown(current.current);
  if (progress < 1) frame = requestAnimationFrame(step);
});
```

- `progress` : la part du temps écoulé, de 0 à 1.
- `1 - (1 - progress) ** 3` : une courbe qui va vite au début et ralentit à la fin (`**` veut dire « puissance »).
- Exemple, total de 67,58 € sur 600 ms : à 300 ms, `progress` = 0,5, `eased` = 1 − 0,5³ = 0,875, on affiche 59,13 €.
- Utilisé pour le total de l'accueil (600 ms, part de 0 au premier affichage) et les trois montants des Statistiques au passage Mois / Année (400 ms). VoiceOver lit le montant final grâce à un `aria-label`, pas les valeurs de passage. Avec « Réduire les animations », la valeur s'affiche directement.

**Les anneaux qui se dessinent** (`components/tag-ring.tsx`) : chaque segment est un arc dont on anime la longueur visible avec `useAnimatedProps`, la méthode de la doc de Reanimated pour les dessins SVG.

```tsx
const visible = Math.min(segment.length, Math.max(0, drawn.value * circumference - segment.start));
return { strokeDasharray: [visible, circumference] };
```

Un trait imaginaire parcourt le cercle (`drawn` de 0 à 1 en 700 ms). Chaque segment ne montre que la part déjà parcourue depuis son début : les segments se suivent. Exemple : cercle de 251 points, segment de 50 qui commence à 100. À mi-parcours, le trait est à 125,5 : on montre 25,5 points du segment.

**Le fond du tag actif qui glisse** (`components/tag-filter-row.tsx`, nouveau) : trois couches dans la rangée. D'abord les fonds blancs de chaque puce, puis le fond foncé qui glisse (200 ms), puis les puces elles-mêmes, sans fond (`backgroundFromRow`). Le fond foncé passe ainsi sous le texte et au-dessus des fonds blancs. Chaque puce mesure sa place avec `onLayout`, pour que le fond sache où aller. Avec « Réduire les animations », il se pose sur la nouvelle puce et apparaît en fondu.

**Les feuilles en ressort** (`hooks/use-sheet-motion.ts`, nouveau, pour la feuille du tag et les feuilles d'autorisation) :

```ts
offset.set(withSpring(0, { duration: motion.sheetSpring, dampingRatio: motion.sheetDamping }));
```

La feuille part d'une hauteur d'écran plus bas et remonte avec un léger rebond. Pour se fermer, elle descend (250 ms), puis seulement la fenêtre est retirée. La feuille est prolongée de 32 points sous l'écran (`size.sheetBounce`) : quand elle rebondit vers le haut, on ne voit pas de trou en dessous. Le fond assombri apparaît en fondu. Avec « Réduire les animations », il ne reste que le fondu.

**Les badges qui rebondissent** (`components/subscription-row.tsx`) : « Aujourd'hui », « Demain », « Fin demain » passent de 80 % à 112 % puis 100 % en 300 ms, à leur première apparition du jour (voir les limites en partie 9).

**L'état vide** (`components/orbit-illustration.tsx`) : la planète fait le tour de l'orbite en 8 s, en boucle.

**Les fenêtres de confirmation** (`components/confirm-dialog.tsx`) : la `Modal` joue déjà le fondu ; la carte grossit en plus de 94 % à 100 % en 200 ms (`ZoomIn`).

### 10.6 L'écran verrouillé : `orbit/src/components/lock-screen.tsx`

En attendant Face ID, un anneau lime pulse autour de la pastille (2,4 s) et une ligne de scan la parcourt de haut en bas (1,8 s), en boucle ; le cadenas descend de 5 points et revient une fois à l'apparition, comme s'il se fermait (600 ms). La pastille contient un cadenas et non une icône Face ID : c'est la maquette. Les boucles utilisent `useLoop`, sorti de la présentation dans son propre fichier (`hooks/use-loop.ts`) pour être partagé.

### 10.7 Les micro-animations

- **Champ qui tremble** (`components/text-field.tsx`) : quand un message d'erreur apparaît ou change, le champ fait 3 allers-retours de 6 points en 360 ms ; le message apparaît en fondu. Tous les champs de l'app en profitent : c'est le même composant.
- **Planète dans le bouton** (`components/button.tsx`) : `status="busy"` remplace le texte par une petite planète qui tourne autour d'un anneau en pointillés (1,2 s par tour). Connexion, Inscription, et l'envoi du formulaire.
- **Coche d'enregistrement** : `status="done"` montre une coche. Le formulaire l'affiche 400 ms après un enregistrement réussi, puis se ferme.

```tsx
// Avec « Réduire les animations », pas de coche : la feuille se ferme tout de suite.
if (!reduced) {
  setSaved(true);
  await new Promise((resolve) => setTimeout(resolve, motion.saveCheck));
}
router.back();
```

  `new Promise((resolve) => setTimeout(resolve, 400))` : une attente de 400 ms qu'on peut `await`.
- **« + » à 45°** (accueil) : il tourne pendant que le formulaire monte, et revient quand l'accueil reprend la main (`useFocusEffect`).

Dans ces états, le bouton ignore les appuis mais ne se grise pas, comme dans la maquette ; VoiceOver annonce toujours son libellé (`aria-label`) et « occupé » (`aria-busy`).

### 10.8 Les tests et Jest

Le bouton et le champ utilisent maintenant Reanimated, et les deux tests de composant de l'étape 19 ne démarraient plus (« Cannot read properties of undefined »). Reanimated est surtout du code natif, absent de Jest. La doc « Testing with Jest » de Reanimated 4 demande deux réglages, ajoutés dans `orbit/package.json` :

```json
"jest": {
  "preset": "jest-expo",
  "resolver": "react-native-reanimated/jest/resolver",
  "setupFilesAfterEnv": ["./jest-setup.js"]
}
```

et un fichier `orbit/jest-setup.js` :

```js
require('react-native-reanimated').setUpTests();
```

Le « resolver » fait charger à Jest la version web de Reanimated, qui marche sans téléphone ; `setUpTests` prépare son horloge simulée. Les 159 tests passent.

Le scénario Maestro (`orbit/.maestro/ajout-abonnement.yaml`) touche « Passer » si la présentation s'ouvre après la connexion.

### 10.9 Les valeurs ajoutées à `theme.ts`

`size.splashLogo` (128), `size.splashSatellite` (8), `size.sheetBounce` (32), `size.busyOrbit` (28), `type.splash` (34 points) ; dans `motion` : `splashExitScale` (0,92), `splashSatelliteX` et `splashSatelliteY` (42 et 17), `sheetSpring`, `sheetDamping`, `sheetClose`, `badgeFrom` et `badgeOvershoot` (0,8 et 1,12), `dialogFrom` (0,94), `scanRange`, `lockShackle`, `shake` et `shakeDistance`, `fabTurn`.

### 10.10 Ce qui a été vérifié dans le simulateur iOS (30 nov.)

- Build de développement refait après `npx expo prebuild --platform ios`.
- **Splash, en clair** : captures toutes les 0,65 s. Splash natif (logo d'Orbit sur fond beige), puis splash animé au même endroit, sans saut ; la planète et le satellite changent de place d'une capture à l'autre ; « Orbit » et la phrase apparaissent ; environ 3,4 s plus tard, la présentation entre en fondu.
- **Splash, en sombre** (apparence du simulateur passée en sombre, puis remise en clair) : natif et animé sur fond sombre, anneau clair.
- **Accueil** : anneau complet avec ses segments, rangée de tags identique à avant (puces blanches, « Tous » foncé), total exact.
- **Écran verrouillé** (forcé le temps de la capture, code remis) : anneau pulsé, ligne de scan à deux hauteurs différentes sur deux captures à 0,9 s d'écart. La demande de code du téléphone n'est apparue qu'après le splash.
- Défaut trouvé et corrigé : la présentation par-dessus l'écran verrouillé (10.3).
- `tsc`, lint et 159 tests passent, aussi sur l'état de chaque point pris seul (vérifié dans une copie temporaire du dépôt).

Ce qui bouge **au toucher** n'a pas pu être vérifié par moi : c'est la liste de la partie 10.11.

### 10.11 Ce que tu dois regarder sur le simulateur

Metro lancé (`npx expo start --port 8082 --dev-client`), Orbit ouverte :

1. **Lancement** : ferme Orbit complètement, rouvre-la. Logo au centre, la planète tourne sur l'anneau (un tour en 4 s), un petit point foncé tourne en ellipse, « Orbit » et la phrase apparaissent, puis tout rétrécit un peu et s'efface. **Le logo ne doit pas sauter** au passage du splash natif au splash animé.
2. **Même chose en sombre** : Réglages du simulateur > Développeur > Apparence sombre (ou Cmd + Maj + A), puis relance.
3. **Accueil** : à l'arrivée, le total défile de 0 jusqu'à sa valeur, l'anneau « abos » se dessine segment par segment, les badges « Aujourd'hui » / « Demain » font un petit rebond.
4. **Tags** : touche « Cloud » puis « Internet & Tél. » : le fond foncé glisse d'une puce à l'autre.
5. **Appui long sur un tag** : la feuille monte avec un léger rebond ; « Fermer » la fait redescendre.
6. **Supprimer une ligne** (glisser à gauche) : la fenêtre « Supprimer … ? » apparaît en fondu avec un léger zoom.
7. **« + »** : il tourne de 45° pendant que le formulaire monte. Remplis et touche « Ajouter l'abonnement » : la planète tourne dans le bouton, puis une coche, puis la feuille se ferme ; le « + » revient droit.
8. **Formulaire vide**, touche « Ajouter l'abonnement » : les champs en erreur tremblent, les messages apparaissent en fondu.
9. **Statistiques** : l'anneau de répartition se dessine ; touche « Année » : les montants défilent vers leur nouvelle valeur.
10. **État vide** : Profil > « Vider la liste » ; sur l'accueil, la planète de l'illustration tourne lentement. « Annuler » dans le toast pour tout récupérer.
11. **Déconnexion puis connexion** : la planète tourne dans « Se connecter » pendant l'envoi.
12. **Écran verrouillé** : Features > Face ID > Enrolled, active « Verrouiller avec Face ID » dans le profil, ferme et rouvre Orbit : après le splash, l'écran verrouillé avec l'anneau et la ligne de scan ; Features > Face ID > Matching Face pour déverrouiller.
13. **Feuille des rappels** (Profil, interrupteur des rappels si la permission n'est pas encore donnée) : elle monte avec un rebond ; « Plus tard » la fait redescendre.
14. **« Réduire les animations »** activé (7.3), Orbit relancée : la planète du splash ne bouge pas mais le splash s'efface en fondu ; les montants s'affichent directement ; les anneaux apparaissent en fondu ; le fond du tag apparaît en fondu sur la nouvelle puce ; les feuilles et la fenêtre de confirmation apparaissent en fondu sans bouger ; pas de rebond des badges, pas de tremblement (le message d'erreur apparaît quand même en fondu), pas de coche ; l'écran verrouillé est immobile.

**À vérifier à l'étape 22** (vrai téléphone) : splash sur un build Release (iPhone et Android, clair et sombre ; sur Android 12 et plus, le système pose l'icône dans un cercle, à regarder) ; fluidité du splash et des anneaux sur un Android d'entrée de gamme ; écran verrouillé avec le vrai Face ID et l'empreinte.

---

## 11. Pour l'expliquer à l'oral

« La présentation est une `Modal` posée par-dessus l'app, comme l'écran verrouillé. Une fonction pure testée choisit les écrans : sans biométrie, pas d'écran Face ID ; au "Revoir", pas les autorisations déjà données. Les écrans 4 et 5 appellent les mêmes fonctions d'activation que le profil, donc il n'y a qu'un seul chemin pour demander une permission. Les animations utilisent Reanimated : elles tournent sur le fil d'interface. Avec "Réduire les animations", Reanimated coupe tout par défaut ; nous, on garde des fondus, comme le demande le cahier des charges. Au lancement, le splash natif fixe est remplacé par un écran identique qui s'anime pendant que l'app se prépare dessous ; les fenêtres qui passent au-dessus de tout attendent sa fin. »

---

## Pour aller plus loin

- Reanimated, `useReducedMotion` : https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/
- Reanimated, accessibilité et `ReduceMotion` : https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/
- Reanimated, animations d'entrée et de sortie : https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/entering-exiting-animations/
- Reanimated, transitions de mise en page : https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/layout-transitions/
- Reanimated, animations de liste (`itemLayoutAnimation`) : https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/list-layout-animations/
- Reanimated, `useAnimatedScrollHandler` : https://docs.swmansion.com/react-native-reanimated/docs/scroll/useAnimatedScrollHandler/
- Reanimated, `useAnimatedProps` et le SVG : https://docs.swmansion.com/react-native-reanimated/docs/guides/animating-svg/
- Reanimated, `withSpring` : https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/
- Reanimated, tests avec Jest : https://docs.swmansion.com/react-native-reanimated/docs/guides/testing/
- Expo, écran de lancement (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/
- Expo, splash et icône : https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/
