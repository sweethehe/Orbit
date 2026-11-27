# Étape 17b — Corrections après les tests sur appareil

## En une phrase

Après les tests du 27 novembre sur l'iPhone 13, le simulateur iPhone 18 Pro (iOS 27) et l'émulateur Android Medium_Phone (API 37), deux défauts propres à Android sont corrigés : un **liseré rouge et vert** autour des lignes de l'accueil (F7, gestes) et un texte qui parlait de **Face ID sur Android** (N2). Un troisième point, sur le simulateur iOS, est expliqué sans changer le code (N1).

---

## 1. Les notions à connaître

### Un rendu différent sur iOS et sur Android

React Native ne dessine pas lui-même : il demande à iOS ou à Android de le faire (guide, partie 3.1). Les deux systèmes reçoivent les mêmes styles, mais ne les dessinent pas tout à fait de la même façon. Un écart d'un pixel peut donc n'apparaître que sur l'un des deux. C'est le cas du liseré.

### `Platform.OS`

`Platform` est un outil de React Native qui dit sur quel système tourne l'app. `Platform.OS` vaut `'ios'` sur un iPhone et `'android'` sur un téléphone Android. On s'en sert pour choisir un texte : « Face ID » sur iPhone, « empreinte » sur Android.

### Une valeur partagée (`SharedValue`)

Les animations et les gestes tournent sur un fil à part, le **fil d'interface**, pour rester fluides même quand l'app calcule autre chose. Une **valeur partagée** est un nombre que ce fil lit et modifie à chaque image. Ici, la bibliothèque de glissement en fournit une : `translation`, le nombre de points dont la ligne s'est déplacée. 0 : la ligne est fermée. Positif : elle est partie à droite. Négatif : elle est partie à gauche.

Analogie : un tableau d'affichage que le fil d'interface met à jour 60 fois par seconde, et que les styles animés consultent à chaque fois.

### `useAnimatedStyle`

Un hook de la bibliothèque Reanimated. Il fabrique un style (comme ceux de `StyleSheet`) **recalculé à chaque image** à partir de valeurs partagées. Le style se recalcule sur le fil d'interface, sans redessiner tout le composant.

### `Animated.createAnimatedComponent`

Un composant ordinaire, comme `Pressable`, ne sait pas lire un style animé. `createAnimatedComponent` en fabrique une version « animable » qui le sait. On l'appelle une fois, en dehors du composant, et on utilise le résultat comme un `Pressable` normal.

### L'opacité

L'opacité dit à quel point un élément est visible : 1, entièrement visible ; 0, invisible. Un élément à l'opacité 0 garde sa place, mais on ne le voit plus.

---

## 2. Ce que l'on voit à l'écran

- **Accueil, sur Android** : les lignes fermées n'ont plus de fin liseré rouge ou vert autour d'elles. Le glissement ne change pas : à gauche, « Supprimer » en rouge apparaît sous la ligne ; à droite, « Pause » ou « Reprendre » en vert.
- **Profil > Sécurité, sur Android, sans empreinte enregistrée** : le texte sous « Verrouiller avec l'empreinte » dit « Configure une empreinte dans les réglages du téléphone. ». Sur l'iPhone, le texte ne change pas : « Configure Face ID ou une empreinte dans les réglages du téléphone. ».
- **« Ouvrir les réglages »** : rien ne change. Sur un vrai iPhone, le bouton ouvre la page d'Orbit dans les Réglages.

---

## 3. Ce qui a été fait

| Fichier | Changement |
| --- | --- |
| `orbit/src/components/swipeable-row.tsx` | Les panneaux « Pause » et « Supprimer » sont invisibles tant que la ligne ne s'écarte pas de leur côté |
| `orbit/src/app/(app)/(tabs)/profile.tsx` | Texte « sans biométrie » propre à Android |
| `refs/Orbit — Cahier des charges complet.md` | Texte Android ajouté dans N2 |
| `orbit/app.json` | `android.package` et deux autorisations, ajoutés par `npx expo run:android` (vérifiés, partie 3.4) |
| `.gitignore` (nouveau, à la racine du dépôt) | Ignore le dossier `.idea/` d'Android Studio |

### 3.1 Le liseré : la cause

**Ce qu'on voyait.** Sur Android, un fin trait rouge et vert entourait chaque ligne fermée de l'accueil. Sur l'iPhone, rien.

**Première raison : les panneaux sont toujours là.** La bibliothèque de glissement (`ReanimatedSwipeable`, de `react-native-gesture-handler` 3.3.0) pose les deux panneaux d'action **sous** la ligne, en permanence, même quand la ligne est fermée. On l'a lu dans son code, `node_modules/react-native-gesture-handler/src/components/ReanimatedSwipeable/ReanimatedSwipeable.tsx` : les deux panneaux ont le style `absoluteFill` (ils remplissent toute la place de la ligne) et sont dessinés avant elle, donc derrière. Tant que la ligne les couvre entièrement, on ne les voit pas.

**Deuxième raison : sur Android, la ligne ne couvre pas tout.** Chaque ligne a des coins arrondis et un contour de 1 point (`borderWidth: 1`). En sombre, ce contour est gris (`cardBorder`, `#2c2e38`). En clair, il est **transparent** (`cardBorder: 'transparent'` dans `theme.ts`). Or Android dessine le fond d'une vue un peu plus petit qu'elle quand elle a un contour et des coins arrondis. On l'a lu dans le code d'Android de React Native 0.88, `node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/uimanager/drawable/BackgroundDrawable.kt` :

```kotlin
    if (hasBorder && borderRadius?.hasRoundedBorders() == true) {
      backgroundRect.left += pathAdjustment
      backgroundRect.top += pathAdjustment
      backgroundRect.right -= pathAdjustment
      backgroundRect.bottom -= pathAdjustment
    }
```

- `if (hasBorder && … hasRoundedBorders() …)` : si la vue a un contour **et** des coins arrondis…
- `backgroundRect` : le rectangle où Android peint le fond (le blanc de la ligne).
- `pathAdjustment` vaut `0.8f`, soit 0,8 pixel. Chaque bord du fond rentre de 0,8 pixel vers l'intérieur. Android le fait pour que le contour, dessiné par-dessus, recouvre bien le fond, sans fente entre les deux.

Avec un contour opaque, le contour couvre cet anneau. Avec notre contour transparent, il reste un anneau vide de 0,8 pixel tout autour de la ligne. À travers lui, on voyait les panneaux rouge et vert posés dessous. iOS ne rétrécit pas le fond : il n'y a pas d'anneau, donc pas de liseré.

Analogie : une nappe blanche posée sur une table rouge. iOS taille la nappe juste à la taille de la table. Android la taille un tout petit peu plus petite, en comptant sur une bordure pour cacher le bord ; notre bordure est en verre, donc on voit le rouge.

### 3.2 Le liseré : la correction, `orbit/src/components/swipeable-row.tsx`

Idée : un panneau ne sert à rien tant que la ligne ne s'est pas écartée de son côté. On le rend invisible (opacité 0) jusque-là. Il n'y a alors plus rien de coloré sous la ligne fermée, quel que soit le thème.

On aurait pu enlever le contour en clair. Mais ça ne règle que le thème clair, et le contour garde la même taille de ligne dans les deux thèmes. Masquer les panneaux règle le problème à sa source.

```tsx
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
```

- On fabrique une fois pour toutes un `Pressable` capable de lire un style animé (partie 1).

```tsx
// Les deux panneaux restent posés sous la ligne, même fermée. Sur Android, une vue qui a un contour
// et des coins arrondis voit son fond rétréci de 0,8 pixel pour laisser place au contour ; en clair,
// notre contour est transparent, et le rouge et le vert dépassaient en liseré. On n'affiche donc un
// panneau que quand la ligne s'écarte de son côté.
function useRevealStyle(translation: SharedValue<number>, side: 'left' | 'right') {
  return useAnimatedStyle(() => ({
    opacity: (side === 'left' ? translation.value > 0 : translation.value < 0) ? 1 : 0,
  }));
}
```

- `function useRevealStyle(…)` : un petit hook maison (son nom commence par `use`), utilisé par les deux panneaux. *Reveal* veut dire « dévoiler ».
- `translation: SharedValue<number>` : la valeur partagée du déplacement de la ligne, donnée par la bibliothèque. `<number>` dit que c'est un nombre.
- `side: 'left' | 'right'` : le côté du panneau. `|` veut dire « ou » : seules ces deux valeurs sont acceptées.
- `useAnimatedStyle(() => ({ … }))` : le style recalculé à chaque image. Les parenthèses autour des accolades, `({ … })`, servent à rendre un objet depuis une fonction fléchée (guide, partie 1.3).
- `translation.value` : on lit le nombre dans la valeur partagée avec `.value`.
- `side === 'left' ? translation.value > 0 : translation.value < 0` : pour le panneau de gauche (« Pause »), la ligne doit être partie à droite (déplacement positif) ; pour celui de droite (« Supprimer »), à gauche (négatif). `? :` choisit entre les deux tests.
- `? 1 : 0` : si le test est vrai, opacité 1 ; sinon 0.

Exemple chiffré : ligne fermée, `translation.value` vaut 0. Les deux tests sont faux, les deux panneaux sont à 0. Tu glisses de 30 points vers la gauche : `translation.value` vaut -30, le panneau « Supprimer » passe à 1, « Pause » reste à 0.

```tsx
function PauseAction({ paused, translation, onPress }: { paused: boolean; translation: SharedValue<number>; onPress: () => void }) {
  const { colors } = useTheme();
  const revealStyle = useRevealStyle(translation, 'left');

  return (
    <AnimatedPressable role="button" onPress={onPress} style={[styles.action, { backgroundColor: colors.lime }, revealStyle]}>
```

- Le panneau « Pause » était écrit directement dans `renderLeftActions`. Un hook ne s'appelle que dans un composant : on l'a donc sorti dans son propre composant, `PauseAction`, comme l'était déjà `DeleteAction`.
- `style={[…, revealStyle]}` : un tableau de styles. Le dernier ajoute l'opacité animée aux styles habituels (taille, coins, couleur).

```tsx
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
```

- La bibliothèque appelle `renderLeftActions` avec deux valeurs partagées : `_progress` (l'avancement de 0 à 1) et `translation` (le déplacement). Le `_` au début de `_progress` signale qu'on ne s'en sert pas. On transmet `translation` à `PauseAction`.
- Pourquoi `translation` et pas `_progress` ? Quand la ligne se referme, `_progress` revient vers 0 avec un léger rebond, en décalé. `translation` dit exactement où est la ligne.

`DeleteAction` reçoit la même chose : `const revealStyle = useRevealStyle(translation, 'right');` et `revealStyle` à la fin de son `style`.

### 3.3 Le texte Android : `orbit/src/app/(app)/(tabs)/profile.tsx`

**La cause.** Le texte affiché sans biométrie était le même sur les deux systèmes : « Configure Face ID ou une empreinte… ». Face ID n'existe que sur l'iPhone. Le titre, lui, choisissait déjà son texte selon le système ; le texte d'aide non.

Texte Android validé le 27 nov. : « Configure une empreinte dans les réglages du téléphone. ».

```tsx
                <AppText variant="caption" color={colors.inkMuted}>
                  {lock.available
                    ? 'Demandé à l’ouverture et après 30 s en arrière-plan.'
                    : Platform.OS === 'ios'
                      ? 'Configure Face ID ou une empreinte dans les réglages du téléphone.'
                      : 'Configure une empreinte dans les réglages du téléphone.'}
                </AppText>
```

- `lock.available ? … : …` : si une biométrie est configurée, le texte habituel ; sinon, le texte d'aide.
- `Platform.OS === 'ios' ? … : …` : dans le cas « sans biométrie », un second choix selon le système. Deux `? :` imbriqués se lisent de haut en bas.

Le cahier des charges (N2) donne maintenant les deux textes.

### 3.4 `orbit/app.json`, modifié par `npx expo run:android`

Au premier `npx expo run:android`, Expo a ajouté deux réglages dans la partie `android` :

```json
      "permissions": [
        "android.permission.USE_BIOMETRIC",
        "android.permission.USE_FINGERPRINT"
      ],
      "package": "com.itsenoraaa.orbit"
```

- **`package`** : l'identifiant unique de l'app sur Android, comme `bundleIdentifier` sur iOS (`com.its-enoraaa.orbit`). La documentation Expo (SDK 58) dit qu'il ne peut contenir que des lettres, des chiffres et des tirets bas `_`, séparés par des points. Le tiret `-` est interdit : c'est pour ça qu'Expo a écrit `itsenoraaa` sans tiret. C'est correct, et il ne faut plus le changer : il identifie l'app installée.
- **`permissions`** : la documentation dit que cette liste **ajoute** des autorisations à l'app. `USE_BIOMETRIC` permet d'utiliser l'empreinte ; `USE_FINGERPRINT` est son ancien nom (Android 9 et avant). La documentation de `expo-local-authentication` dit que le module les ajoute déjà tout seul. Les avoir aussi dans `app.json` ne change rien et ne retire aucune autre autorisation (par exemple celle des notifications). On les garde : c'est ce qu'a écrit l'outil, et ça rend l'autorisation visible.

Ce fichier est à commiter avec le reste.

### 3.5 `.gitignore` à la racine

Android Studio crée un dossier `.idea/` à l'endroit où on l'ouvre : ses réglages personnels (fenêtres ouvertes, préférences). Ils ne concernent que ton Mac. Le fichier `.gitignore` dit à git de ne pas les proposer au commit.

```
# Réglages d’Android Studio
.idea/
```

Il est à la racine du dépôt (`Orbit/`), parce que `.idea/` est apparu là. Le `.gitignore` de `orbit/` ne vaut que pour le dossier `orbit/`.

### 3.6 « Ouvrir les réglages » sur le simulateur : pas de correction

**Ce qu'on voyait.** Sur le simulateur iOS 27, « Ouvrir les réglages » ouvre l'accueil des Réglages. Sur l'iPhone 13, la page d'Orbit.

**Notre code.** Le bouton appelle `Linking.openSettings()` (`orbit/src/hooks/use-reminders.tsx`). Dans React Native 0.88, cette fonction ouvre l'adresse `UIApplicationOpenSettingsURLString` d'Apple (`node_modules/react-native/Libraries/LinkingIOS/RCTLinkingManager.mm`).

**La documentation.**

- React Native : `openSettings()` « Open the Settings app and displays the app's custom settings, if it has any. »
- Apple : cette adresse sert à « launch the Settings app and display your app's custom settings, if it has any. »

Les deux disent « s'il y en a » (*if it has any*). Aucune ne parle du simulateur. On n'a trouvé aucune documentation officielle sur un comportement propre au simulateur iOS 27. Un échange ancien des forums Apple (2018) décrit le même symptôme quand l'app n'est pas encore inscrite dans les Réglages, par exemple juste après une réinstallation ; c'est ton cas sur le simulateur, mais ce n'est pas une source officielle.

**Conclusion.** Notre code utilise la fonction prévue pour ça, comme le dit la documentation, et la bonne page s'ouvre sur un vrai iPhone. Il n'y a pas de problème dans notre code : rien n'est changé. Ce qui compte pour la démo, c'est le vrai téléphone.

---

## 4. Règles métier appliquées

| Règle | Exemple |
| --- | --- |
| Un panneau n'est visible que quand la ligne s'écarte de son côté | Ligne fermée (0) : rien. Glissée de -30 points : « Supprimer » visible. Glissée de +30 points : « Pause » visible |
| Les libellés suivent le système (cahier des charges, N2) | iPhone sans Face ID : « Configure Face ID ou une empreinte… » ; Android sans empreinte : « Configure une empreinte dans les réglages du téléphone. » |

---

## 5. Configuration à faire toi-même

### Faut-il refaire `npx expo run:android` ?

**Non.** Les deux corrections sont dans `src/` : Metro les envoie à l'app déjà installée. Le changement de `app.json` a été fait **par** `npx expo run:android` lui-même : l'app installée le contient déjà.

1. Démarre l'émulateur depuis Android Studio (**Device Manager** > bouton lecture).
2. Dans un terminal, dossier `orbit` : `npx expo start`. Si le port 8081 est pris par un autre projet : `npx expo start --port 8082`.
3. Dans l'émulateur, ouvre l'app **Orbit** (pas Expo Go). Si elle ne trouve pas Metro toute seule, choisis le serveur dans la liste qu'elle affiche, ou appuie sur `a` dans le terminal de Metro.
4. Si l'app était déjà ouverte : appuie sur `r` dans le terminal de Metro pour recharger.

### Commiter

Le dossier `.idea/` n'apparaît plus dans `git status`. Le fichier `.gitignore` de la racine, lui, apparaît : il est à commiter.

---

## 6. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (138 tests).

### 6.1 Les manipulations à faire sur l'émulateur Android

1. **Plus de liseré, en clair.** Profil > Apparence > Clair. Reviens sur l'accueil et regarde le bord des lignes fermées, de près (zoom de l'émulateur si besoin) : aucun trait rouge ni vert.
2. **Plus de liseré, en sombre.** Même chose en Sombre.
3. **Glissement vers la gauche.** Glisse une ligne vers la gauche : « Supprimer » en rouge apparaît dès que la ligne bouge, comme avant. Lâche à mi-course : la ligne reste ouverte. Touche la ligne : elle se referme, et le rouge disparaît.
4. **Glissement vers la droite.** Glisse une ligne vers la droite : « Pause » en vert apparaît. Même chose sur une ligne en pause : « Reprendre ».
5. **Glissement complet.** Glisse une ligne jusqu'au bout vers la gauche : la fenêtre « Supprimer … ? » s'ouvre. Touche « Annuler ».
6. **Texte sans empreinte.** Réglages de l'émulateur > **Security & privacy > Device unlock** > **Fingerprint Unlock** : supprime l'empreinte. Reviens dans Orbit > Profil > Sécurité : titre pâli, interrupteur inactif, « Configure une empreinte dans les réglages du téléphone. ». Réenregistre ensuite l'empreinte (doc 16, partie 6.4) si tu veux continuer à tester le verrouillage.

Sur l'iPhone, rien n'a changé à l'écran. Tu peux refaire la manipulation 3 en passant, pour vérifier que le glissement est identique.

### Résultats

| Test | Résultat |
| --- | --- |
| `tsc`, lint, 138 tests | Passent (27 nov.) |
| Manipulations 1 à 6 sur l'émulateur Android | À vérifier |

---

## 7. Ce qui reste à surveiller

- **Pendant le glissement**, la ligne est déplacée et le panneau visible : l'anneau de 0,8 pixel existe toujours, mais il laisse voir le panneau du même côté, déjà visible. Il n'est pas gênant.
- **Le contour transparent du thème clair** reste dans `theme.ts`. Toute autre vue posée sur un fond coloré, avec un contour transparent et des coins arrondis, montrerait le même liseré sur Android. Aujourd'hui, seules les lignes glissables sont dans ce cas.
- **Simulateur iOS 27** : « Ouvrir les réglages » mène à l'accueil des Réglages. À la démo, utilise le vrai iPhone.
- **Texte agrandi au maximum** : plusieurs écrans deviennent illisibles. Reporté à l'étape 21 (détail dans `docs/16b-retouches.md` et la roadmap).

---

## Pour aller plus loin

- `ReanimatedSwipeable` (gesture-handler 3.3.0) : le code installé, `orbit/node_modules/react-native-gesture-handler/src/components/ReanimatedSwipeable/ReanimatedSwipeable.tsx`
- Fond d'une vue sur Android (React Native 0.88) : `orbit/node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/uimanager/drawable/BackgroundDrawable.kt`
- `useAnimatedStyle` et `createAnimatedComponent` (Reanimated 4.7.1) : la JSDoc de `orbit/node_modules/react-native-reanimated/lib/typescript/hook/useAnimatedStyle.d.ts` et de `…/createAnimatedComponent/createAnimatedComponent.d.ts`, qui renvoient vers https://docs.swmansion.com/react-native-reanimated/docs/core/useAnimatedStyle et https://docs.swmansion.com/react-native-reanimated/docs/core/createAnimatedComponent
- `Linking.openSettings()` : https://reactnative.dev/docs/linking
- Apple, `openSettingsURLString` : https://developer.apple.com/documentation/uikit/uiapplication/opensettingsurlstring
- Configuration de l'app, `android.package` et `android.permissions` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/config/app/
- `expo-local-authentication`, autorisations Android (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/
