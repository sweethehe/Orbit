# Étape 16 — Le verrouillage par Face ID ou empreinte

## En une phrase

Si tu l'actives dans le profil, **Orbit se verrouille** : à l'ouverture, et quand tu reviens après plus de 30 secondes ailleurs, l'écran « Orbit est verrouillé » cache tes abonnements jusqu'à ce que ton visage (Face ID) ou ton empreinte te reconnaisse. Le code du téléphone sert de secours.

C'est la fonctionnalité native N2 du cahier des charges, la deuxième « fonctionnalité du téléphone » exigée par la checklist du projet final (la première est N1, les notifications, doc 15).

---

## 1. Les notions à connaître

Déjà vus : contexte et fournisseur (doc 03), `AsyncStorage` (doc 08b), effet `useEffect` (doc 06), `Modal` et feuille (doc 10), interrupteur `Switch` (doc 14), fonction pure et test (doc 04), build de développement, module natif et plugin de configuration, `AppState`, « expliquer avant de demander » (doc 15).

**Biométrie**
Reconnaître une personne à son corps : son visage (Face ID sur iPhone) ou son empreinte digitale (sur la plupart des Android). Orbit ne voit **jamais** ton visage ni ton empreinte. Elle demande au téléphone « est-ce bien le propriétaire ? », et le téléphone répond seulement oui ou non. C'est comme demander à un vigile de vérifier un badge : tu n'as pas le badge en main, tu reçois juste la réponse.

**Authentification locale**
Cette vérification se fait **sur le téléphone**, sans serveur, sans Supabase. Elle n'a rien à voir avec ta connexion à ton compte Orbit (e-mail et mot de passe, doc 03). Le verrouillage est une **porte en plus** devant une app où tu es déjà connectée.

**Biométrie « configurée »**
Un téléphone peut avoir le matériel (la caméra Face ID, le capteur d'empreinte) sans que personne n'ait enregistré son visage ou son doigt. Orbit vérifie les deux : le matériel existe, **et** une empreinte ou un visage est enregistré. Sinon, l'interrupteur est grisé.

**Code de secours**
Si Face ID échoue plusieurs fois (lunettes de soleil, masque), le téléphone propose de taper **son code** (celui qui déverrouille l'iPhone). C'est le système qui affiche ce clavier, pas Orbit. Orbit ne connaît pas ton code.

**Arrière-plan et premier plan**
L'app est **au premier plan** quand tu l'as sous les yeux. Elle passe **en arrière-plan** quand tu reviens à l'écran d'accueil ou ouvres une autre app : elle reste en mémoire, mais elle n'est plus affichée. `AppState` (doc 15) prévient Orbit de ces changements. Sur iPhone, il existe un état entre les deux, « inactive » : par exemple quand tu descends le centre de notifications, ou quand la fenêtre Face ID s'affiche par-dessus Orbit.

**`useRef` : une mémoire qui ne redessine pas**
`useState` (doc 06) garde une valeur **et** redessine l'écran quand elle change. `useRef` garde une valeur **sans** redessiner. On l'utilise pour noter l'heure du départ en arrière-plan : c'est une information de travail, rien ne change à l'écran quand on la note. On lit et on change la valeur avec `.current` (par exemple `backgroundAt.current = Date.now()`).

**Horodatage (`Date.now()`)**
`Date.now()` donne l'instant présent sous forme d'un grand nombre : le nombre de **millisecondes** écoulées depuis le 1er janvier 1970. C'est pratique pour mesurer une durée : on soustrait deux instants. 30 secondes valent 30 000 millisecondes.

---

## 2. Ce que l'on voit à l'écran

**Le bloc Sécurité du profil** n'est plus grisé :

- Sur iPhone : « Verrouiller avec Face ID ». Sur Android : « Verrouiller avec l'empreinte ». En dessous : « Demandé à l'ouverture et après 30 s en arrière-plan. »
- L'interrupteur est **éteint par défaut**.
- Si le téléphone n'a ni Face ID ni empreinte configurés, le titre est pâli, l'interrupteur est inactif, et le texte devient « Configure Face ID ou une empreinte dans les réglages du téléphone. » (sur Android, depuis l'étape 17b : « Configure une empreinte dans les réglages du téléphone. »)

**La feuille « Garde tes abonnements pour toi »** monte quand tu allumes l'interrupteur : un cadenas vert sur un carré bleu nuit, le titre, « Tes montants, tes dates et tes services restent privés : personne ne peut ouvrir Orbit sans ton visage ou ton empreinte, même avec ton téléphone déverrouillé. », un bouton « Activer Face ID » (« Activer l'empreinte » sur Android) et « Plus tard ».

- « Plus tard » ferme la feuille. L'interrupteur reste éteint.
- « Activer Face ID » lance Face ID. **La première fois**, iOS demande d'abord « Autoriser Orbit à utiliser Face ID ? » avec la phrase « Orbit utilise Face ID pour protéger tes abonnements. ». Si Face ID te reconnaît, l'interrupteur s'allume. Si tu annules, il reste éteint.
- Éteindre l'interrupteur ne demande rien.

**L'écran « Orbit est verrouillé »** couvre tout, même le formulaire ouvert :

- en haut, le petit logo Orbit ;
- au centre, un rond vert avec un cadenas, « Orbit est verrouillé », puis « Utilise Face ID pour voir tes abonnements. » (Android : « Utilise ton empreinte pour voir tes abonnements. ») ;
- en bas, le bouton « Déverrouiller » avec l'icône Face ID (ou empreinte), et « Le code du téléphone fonctionne aussi. »

Toucher « Déverrouiller » lance Face ID. Reconnue : l'écran disparaît, tu retrouves l'écran où tu étais. Annulé ou raté : l'écran reste.

Il apparaît :

1. **à l'ouverture** d'Orbit (l'app était complètement fermée) ;
2. **au retour** dans Orbit, si elle est restée **plus de 30 secondes** en arrière-plan.

---

## 3. Ce qui a été fait

| Fichier | Rôle |
| --- | --- |
| `app.json`, `package.json` | installe le module et déclare la phrase Face ID |
| `src/lib/lock.ts` (nouveau) | la règle des 30 secondes, en fonction pure testable |
| `src/hooks/use-lock.tsx` (nouveau) | **relie tout** : préférence, biométrie disponible, arrière-plan, Face ID, écran verrouillé, feuille |
| `src/components/lock-screen.tsx` (nouveau) | **dessine** l'écran « Orbit est verrouillé » |
| `src/components/permission-sheet.tsx` (renommé, ex-`reminder-sheet.tsx`) | la feuille « expliquer avant de demander », commune aux rappels et au verrouillage |
| `src/app/(app)/_layout.tsx` | place le fournisseur du verrouillage autour des écrans connectés |
| `src/app/(app)/(tabs)/profile.tsx` | branche l'interrupteur de la section Sécurité |
| `src/hooks/use-reminders.tsx` | n'affiche pas la feuille des rappels par-dessus l'écran verrouillé |
| `src/lib/auth.ts` | la déconnexion réinitialise le verrouillage |
| `__tests__/lock-test.ts` (nouveau) | 5 tests de la règle des 30 secondes |

### 3.1 Installer le module et le déclarer : `orbit/package.json`, `orbit/app.json`

```bash
npx expo install expo-local-authentication
```

`npx expo install` choisit la version qui va avec le SDK 58 : `~58.0.3`.

Dans `app.json`, on ajoute le plugin à la liste `plugins`, juste après celui des notifications :

```json
      [
        "expo-local-authentication",
        {
          "faceIDPermission": "Orbit utilise Face ID pour protéger tes abonnements."
        }
      ]
```

- `faceIDPermission` est le seul réglage du plugin. Au build, il écrit cette phrase dans le fichier de réglages de l'app iOS (`Info.plist`), sous la clé **`NSFaceIDUsageDescription`**.
- Pourquoi c'est obligatoire : Apple refuse qu'une app utilise Face ID sans dire pourquoi. Cette phrase s'affiche dans la fenêtre « Autoriser Orbit à utiliser Face ID ? ». Sans elle, d'après la documentation Expo, le module se rabat sur le **code** du téléphone au lieu de Face ID.
- Le texte vient du tableau « Permissions » du cahier des charges.
- Côté Android, la bibliothèque déclare elle-même la permission **`USE_BIOMETRIC`** (et l'ancienne `USE_FINGERPRINT`) : rien à écrire. On l'a vérifié avec `npx expo config --type introspect`, qui affiche la configuration finale :

```
NSFaceIDUsageDescription: 'Orbit utilise Face ID pour protéger tes abonnements.'
'android.permission.USE_BIOMETRIC',
'android.permission.USE_FINGERPRINT'
```

À savoir : `npx expo install` n'a **pas** ajouté le plugin dans `app.json` tout seul. Il a fallu l'écrire.

### 3.2 La règle des 30 secondes : `orbit/src/lib/lock.ts` (nouveau)

```ts
export const LOCK_KEY = 'orbit.lock';

const LOCK_AFTER_MS = 30_000;

// Verrouillée au retour seulement après plus de 30 secondes en arrière-plan (N2) :
// un passage éclair dans une autre app ne redemande pas Face ID.
export function shouldLockOnReturn(backgroundAt: number | null, now: number): boolean {
  return backgroundAt !== null && now - backgroundAt > LOCK_AFTER_MS;
}
```

- `LOCK_KEY` : le nom sous lequel la préférence est rangée dans `AsyncStorage` (le petit carnet du téléphone, doc 08b). Il est exporté (`export`) parce que deux fichiers en ont besoin : le fournisseur qui le lit et l'écrit, et la déconnexion qui l'efface.
- `30_000` : le nombre 30 000. Le `_` sert seulement à lire plus facilement les grands nombres, comme un espace dans « 30 000 ». 30 000 millisecondes = 30 secondes.
- `backgroundAt: number | null` : l'instant du départ en arrière-plan, ou `null` (« rien ») si l'app n'est pas partie.
- `backgroundAt !== null && …` : `!==` veut dire « différent de », `&&` veut dire « et ». La fonction répond vrai seulement si l'app est partie **et** si le temps écoulé (`now - backgroundAt`) dépasse 30 000.
- `>` et non `>=` : le cahier des charges dit « **plus de** 30 secondes ». À 30 secondes pile, on ne verrouille pas.

Pourquoi une fonction à part, avec l'instant présent (`now`) donné en paramètre ? Parce qu'une fonction qui reçoit tout ce dont elle a besoin donne toujours la même réponse : on peut la tester sur l'ordinateur sans attendre 30 vraies secondes (partie 5).

### 3.3 Le chef d'orchestre : `orbit/src/hooks/use-lock.tsx` (nouveau)

C'est un **fournisseur**, comme `RemindersProvider` (doc 15). Il est posé tout autour des écrans connectés, dans `src/app/(app)/_layout.tsx` :

```tsx
    // Verrouillage (N2) : seulement une fois connecté ; il couvre tous les écrans de l'app.
    <LockProvider>
      {/* Le toast vit au-dessus de tous les écrans : il reste visible après un retour (suppression depuis la fiche). */}
      <ToastProvider>
        {/* Rappels (N1) : seulement une fois connecté ; la déconnexion les annule. */}
        <RemindersProvider>
```

Pourquoi ici et pas dans le cadre racine ? Les écrans Connexion et Inscription n'ont rien à cacher : on ne verrouille que la partie où tu es connectée. Et `LockProvider` est **au-dessus** de `RemindersProvider`, parce que les rappels ont besoin de savoir si l'app est verrouillée (3.6).

**Ce que le fournisseur partage.**

```tsx
type LockValue = {
  // Verrouillage réellement en place : interrupteur allumé et biométrie configurée.
  enabled: boolean;
  available: boolean;
  locked: boolean;
  toggle: () => void;
};
```

- `enabled` : le verrouillage est en place.
- `available` : le téléphone a une biométrie configurée.
- `locked` : l'écran verrouillé est affiché en ce moment.
- `toggle` : la fonction que le profil appelle quand on touche l'interrupteur. `() => void` veut dire « une fonction qui ne prend rien et ne rend rien ».

**Le téléphone sait-il reconnaître quelqu'un ?**

```tsx
async function isBiometryAvailable(): Promise<boolean> {
  try {
    const [hasHardware, isEnrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}
```

- `hasHardwareAsync()` : « y a-t-il une caméra Face ID ou un capteur d'empreinte ? »
- `isEnrolledAsync()` : « un visage ou une empreinte est-il enregistré ? »
- `Promise.all([…])` pose les deux questions en même temps et attend les deux réponses (doc 15). `const [a, b] = …` range la première réponse dans `hasHardware`, la seconde dans `isEnrolled`.
- `try … catch` : si le téléphone répond par une erreur, on considère qu'il n'y a pas de biométrie. Mieux vaut un interrupteur grisé qu'une app qui plante.

**Les mémoires du fournisseur.**

```tsx
  const [stored, setStored] = useState(false);
  const [available, setAvailable] = useState(false);
  const [locked, setLocked] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const backgroundAt = useRef<number | null>(null);
  // La fenêtre Face ID et la saisie du code font quitter l'app un instant : ce n'est pas un départ.
  const authenticating = useRef(false);

  const enabled = stored && available;
```

- `stored` : ce qui est noté dans le carnet du téléphone (l'interrupteur allumé ou non).
- `enabled = stored && available` : le verrouillage n'est **réellement** en place que si tu l'as allumé **et** que le téléphone peut te reconnaître. Pourquoi ? Si tu retires Face ID des réglages de l'iPhone après avoir activé le verrouillage, Orbit ne doit pas t'enfermer dehors.
- `backgroundAt` et `authenticating` sont des `useRef` (partie 1) : des informations de travail qui ne changent rien à l'écran.

**Au démarrage : lire la préférence, interroger le téléphone.**

```tsx
  useEffect(() => {
    (async () => {
      const [value, canUse] = await Promise.all([AsyncStorage.getItem(LOCK_KEY).catch(() => null), isBiometryAvailable()]);
      setStored(value === 'true');
      setAvailable(canUse);
      setLocked(value === 'true' && canUse);
      setIsLoaded(true);
    })();
  }, []);
```

- `AsyncStorage.getItem(LOCK_KEY)` lit la préférence. Le carnet ne garde que du texte : on y range `'true'` ou `'false'`, et `value === 'true'` retransforme en vrai / faux.
- `.catch(() => null)` : si la lecture échoue, on fait comme si rien n'était noté.
- `setLocked(value === 'true' && canUse)` : **c'est le verrouillage au lancement.** Si le verrouillage est en place, l'app démarre verrouillée.
- `[]` en fin d'effet : il ne tourne qu'une fois, à l'arrivée du fournisseur.

Tant que ces lectures ne sont pas finies, le fournisseur ne dessine rien :

```tsx
  // Évite d'afficher les abonnements une fraction de seconde avant l'écran verrouillé.
  if (!isLoaded) return null;
```

Sans cette ligne, on verrait l'accueil un court instant, puis l'écran verrouillé. La lecture prend quelques millisecondes, l'attente ne se voit pas.

**Surveiller les départs et les retours.**

```tsx
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (authenticating.current) return;
      if (state === 'background') {
        backgroundAt.current = Date.now();
        return;
      }
      // « inactive » (iOS : centre de notifications, appel entrant) ne compte pas comme un départ.
      if (state !== 'active') return;
      if (enabled && shouldLockOnReturn(backgroundAt.current, Date.now())) setLocked(true);
      backgroundAt.current = null;
      // Face ID a pu être configuré ou retiré dans les réglages pendant l'absence.
      isBiometryAvailable().then(setAvailable);
    });
    return () => subscription.remove();
  }, [enabled]);
```

Ligne par ligne :

1. `AppState.addEventListener('change', (state) => { … })` : « préviens-moi à chaque changement d'état ». `state` vaut `'active'`, `'background'` ou `'inactive'`.
2. `if (authenticating.current) return;` : pendant que Face ID ou le code est affiché, on ignore tout (explication juste après).
3. Départ en arrière-plan : on note l'instant (`Date.now()`) et on s'arrête là (`return`).
4. Tout ce qui n'est pas un retour au premier plan (`'inactive'`) est ignoré. Descendre le centre de notifications ne déclenche donc rien.
5. Retour au premier plan : si le verrouillage est en place **et** si l'absence a duré plus de 30 secondes, on verrouille. C'est la fonction de 3.2 qui décide.
6. On efface l'instant noté : le prochain retour sera mesuré depuis un nouveau départ.
7. On revérifie la biométrie : tu as peut-être configuré Face ID dans les Réglages, et l'interrupteur du profil doit se dégriser.
8. `return () => subscription.remove();` : on arrête d'écouter quand le fournisseur disparaît (déconnexion), ou avant de réécouter quand `enabled` change.

**Pourquoi ignorer les changements pendant Face ID ?** La documentation de React Native dit que sur Android, l'app passe « en arrière-plan » quand une fenêtre du système s'ouvre par-dessus. C'est le cas de l'écran de saisie du code. Sans cette précaution, taper son code pendant plus de 30 secondes reverrouillerait l'app juste après l'avoir déverrouillée.

**Demander Face ID.**

```tsx
  // Sans disableDeviceFallback, le système propose le code du téléphone après des échecs.
  async function authenticate(): Promise<boolean> {
    authenticating.current = true;
    try {
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: LOCK_TEXT, cancelLabel: 'Annuler' });
      return result.success;
    } catch {
      return false;
    } finally {
      authenticating.current = false;
    }
  }
```

- `authenticateAsync` affiche la fenêtre Face ID (ou empreinte) du système, et attend (`await`) la réponse.
- `promptMessage` : le texte de la fenêtre. Sur Android, c'est le titre de la fenêtre d'empreinte. Sur iPhone avec Face ID, il apparaît au moment de taper le code. On reprend la phrase de l'écran verrouillé (« Utilise Face ID pour voir tes abonnements. ») pour ne pas inventer de texte.
- `cancelLabel: 'Annuler'` : sans ce réglage, Android afficherait « Cancel » en anglais.
- Le **code de secours** n'a demandé aucun code de notre part. Par défaut (`disableDeviceFallback` vaut faux), le système propose lui-même le code du téléphone après des échecs. C'est ce que demande le cahier des charges.
- `result.success` vaut vrai si tu as été reconnue.
- `finally { … }` : s'exécute **dans tous les cas**, réussite, échec ou erreur. On est sûrs de baisser le drapeau `authenticating`.

**Allumer, éteindre, déverrouiller.**

```tsx
  function save(next: boolean) {
    setStored(next);
    AsyncStorage.setItem(LOCK_KEY, String(next));
  }

  function toggle() {
    if (!available) return;
    if (enabled) save(false);
    else setSheetVisible(true);
  }

  // L'activation demande une première authentification réussie.
  async function accept() {
    setSheetVisible(false);
    if (await authenticate()) save(true);
  }

  async function unlock() {
    if (await authenticate()) setLocked(false);
  }
```

- `save` change la mémoire **et** le carnet du téléphone. `String(next)` transforme vrai / faux en texte `'true'` / `'false'`.
- `toggle` : sans biométrie, rien. Verrouillage en place : on l'éteint, sans rien demander. Sinon : on montre la feuille.
- `accept` (bouton « Activer Face ID ») : on ferme la feuille, on lance Face ID, et on n'enregistre « activé » **que si** Face ID a réussi. Le cahier des charges le demande : on ne doit pas pouvoir activer un verrou qu'on ne saurait pas ouvrir.
- `unlock` (bouton « Déverrouiller ») : l'écran ne disparaît que si Face ID a réussi.

**Ce qui est dessiné.**

```tsx
  return (
    <LockContext value={{ enabled, available, locked, toggle }}>
      {children}
      {sheetVisible ? <LockSheet onAccept={accept} onLater={() => setSheetVisible(false)} /> : null}
      {/* Une Modal passe aussi par-dessus le formulaire, lui-même présenté en modal. */}
      <Modal visible={locked} animationType="none" onRequestClose={() => {}} statusBarTranslucent navigationBarTranslucent>
        <LockScreen onUnlock={unlock} />
      </Modal>
    </LockContext>
  );
```

- `{children}` : tous les écrans de l'app, dessinés normalement **sous** l'écran verrouillé. Ils restent en place : après le déverrouillage, tu retrouves exactement l'écran où tu étais, même un formulaire à moitié rempli.
- L'écran verrouillé est dans une `Modal` (doc 10) visible quand `locked` est vrai. Pourquoi une `Modal` et pas un simple bloc posé par-dessus ? Le formulaire d'abonnement s'ouvre lui-même en modal, **au-dessus** du reste. Un simple bloc resterait dessous. Une `Modal` passe par-dessus tout.
- `animationType="none"` : l'écran apparaît d'un coup. Un fondu laisserait voir tes abonnements pendant qu'il arrive. (L'animation de déverrouillage de la maquette est prévue à l'étape 20.)
- `onRequestClose={() => {}}` : sur Android, le bouton retour demande à fermer la `Modal`. La fonction vide `() => {}` ne fait rien : on ne sort pas de l'écran verrouillé avec le bouton retour.

### 3.4 L'écran verrouillé : `orbit/src/components/lock-screen.tsx` (nouveau)

```tsx
export const LOCK_TEXT =
  Platform.OS === 'ios' ? 'Utilise Face ID pour voir tes abonnements.' : 'Utilise ton empreinte pour voir tes abonnements.';
```

- `Platform.OS` vaut `'ios'` ou `'android'`. `condition ? a : b` veut dire « si la condition est vraie, a, sinon b ». Les deux phrases viennent de la maquette.
- La phrase est exportée parce que `use-lock.tsx` s'en sert aussi dans la fenêtre Face ID.

Le reste suit la maquette « Lancement, compte et verrouillage » :

```tsx
      <View style={[styles.badge, { backgroundColor: colors.lime }]} aria-hidden>
        <Svg viewBox="0 0 24 24" width={54} height={54} fill="none" stroke={colors.onLime} strokeWidth={1.6}>
          <Rect x={4} y={11} width={16} height={10} rx={2.5} />
          <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </Svg>
      </View>
      <AppText variant="titleLg" role="heading" style={styles.title}>
        Orbit est verrouillé
      </AppText>
```

- Le cadenas est dessiné avec `react-native-svg` (doc 08b) : un rectangle arrondi (`Rect`, le corps) et un trait courbe (`Path`, l'anse). Les coordonnées sont copiées de la maquette.
- `aria-hidden` : le lecteur d'écran (VoiceOver) saute le dessin, qui n'apporte pas d'information. Il lit le titre, que `role="heading"` annonce comme un titre.
- Les couleurs viennent du thème (`colors.lime`, `colors.onLime`) : l'écran suit le mode clair ou sombre.

```tsx
        <Button
          label="Déverrouiller"
          icon={{ ios: 'faceid', android: 'fingerprint', web: 'fingerprint' }}
          onPress={onUnlock}
        />
```

- Le bouton principal existant (`Button`, doc 01), avec une icône différente par système : le symbole Face ID d'Apple sur iPhone, une empreinte sur Android.
- `onUnlock` est la fonction `unlock` du fournisseur, reçue en **prop** (guide, partie 2.3).

### 3.5 La feuille commune : `orbit/src/components/permission-sheet.tsx` (renommé)

À l'étape 15, `reminder-sheet.tsx` dessinait la feuille des rappels. La feuille du verrouillage a exactement la même forme : poignée, illustration, titre, texte, bouton, « Plus tard ». Plutôt que de copier 150 lignes, le fichier est renommé `permission-sheet.tsx` et contient :

- `PermissionSheet` : la forme commune, qui reçoit le titre, le texte, le libellé du bouton et l'illustration en props ;
- `ReminderSheet` : la feuille des rappels, **inchangée à l'écran** ;
- `LockSheet` : la nouvelle feuille.

```tsx
export function LockSheet({ onAccept, onLater }: SheetActions) {
  const { colors } = useTheme();
  return (
    <PermissionSheet
      title="Garde tes abonnements pour toi"
      message="Tes montants, tes dates et tes services restent privés : personne ne peut ouvrir Orbit sans ton visage ou ton empreinte, même avec ton téléphone déverrouillé."
      acceptLabel={Platform.OS === 'ios' ? 'Activer Face ID' : 'Activer l’empreinte'}
      onAccept={onAccept}
      onLater={onLater}
      illustration={
        <View style={[styles.padlock, { backgroundColor: colors.night }]}>
          <Svg viewBox="0 0 24 24" width={48} height={48} fill="none" stroke={colors.lime} strokeWidth={1.5}>
            <Rect x={4} y={11} width={16} height={10} rx={2.5} />
            <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </Svg>
        </View>
      }
    />
  );
}
```

- Titre et texte : tableau « Expliquer avant de demander » du cahier des charges.
- « Activer Face ID » / « Activer l'empreinte » : maquette.
- `illustration={ … }` : on peut donner un morceau d'interface entier en prop, ici le carré bleu nuit (`colors.night`) avec le cadenas vert.

### 3.6 Les rappels attendent le déverrouillage : `orbit/src/hooks/use-reminders.tsx`

La feuille des rappels peut s'ouvrir toute seule à l'ouverture (7 jours après « Plus tard », doc 15). Elle ne doit pas monter par-dessus l'écran verrouillé :

```tsx
  const { locked } = useLock();
```

```tsx
      {/* Proposée à l'ouverture : attend que l'app soit déverrouillée. */}
      {sheetVisible && !locked ? <ReminderSheet blocked={permission.blocked} onAccept={accept} onLater={later} /> : null}
```

`!locked` veut dire « pas verrouillée ». La feuille reste prête, et monte dès que tu as déverrouillé.

### 3.7 Le profil : `orbit/src/app/(app)/(tabs)/profile.tsx`

```tsx
            <Pressable
              role="switch"
              aria-checked={lock.enabled}
              aria-disabled={!lock.available}
              disabled={!lock.available}
              onPress={lock.toggle}
              style={({ pressed }) => [styles.switchRow, pressed && { backgroundColor: colors.pressed }]}>
              <View style={styles.flex}>
                <AppText variant="bodyLg" style={!lock.available && styles.disabled}>
                  {Platform.OS === 'ios' ? 'Verrouiller avec Face ID' : 'Verrouiller avec l’empreinte'}
                </AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {lock.available
                    ? 'Demandé à l’ouverture et après 30 s en arrière-plan.'
                    : 'Configure Face ID ou une empreinte dans les réglages du téléphone.'}
                </AppText>
              </View>
              <Switch value={lock.enabled} onValueChange={lock.toggle} disabled={!lock.available} aria-hidden />
            </Pressable>
```

- Même construction que la ligne des rappels (doc 15) : **toute la ligne** est touchable (`Pressable`), pas seulement le petit interrupteur, pour une cible tactile confortable.
- `role="switch"` et `aria-checked` : VoiceOver annonce « Verrouiller avec Face ID, interrupteur, désactivé ».
- `disabled={!lock.available}` : sans biométrie, la ligne ne réagit pas.
- `!lock.available && styles.disabled` : sans biométrie, le titre est pâli (opacité 0,45, comme dans la maquette). Le texte d'aide reste lisible, parce qu'il explique quoi faire.
- `aria-hidden` sur le `Switch` : la ligne entière est déjà annoncée comme interrupteur, VoiceOver ne doit pas l'annoncer deux fois.

### 3.8 La déconnexion : `orbit/src/lib/auth.ts`

```ts
export async function signOut(): Promise<void> {
  // Le verrouillage est réglé par la personne connectée : la déconnexion le réinitialise (N2).
  await AsyncStorage.removeItem(LOCK_KEY);
  await supabase.auth.signOut();
}
```

- `removeItem` efface la préférence du carnet du téléphone. Le cahier des charges le demande : « la déconnexion la réinitialise ».
- Pourquoi l'effacer **avant** de se déconnecter : si la déconnexion échouait à mi-chemin, le verrou serait quand même retiré, et la personne suivante ne tomberait pas sur un verrou réglé par quelqu'un d'autre.
- Après une nouvelle connexion, l'interrupteur est donc éteint. Il faut le rallumer.

---

## 4. Règles métier appliquées

| Règle (cahier des charges, N2) | Où |
| --- | --- |
| Désactivé par défaut | `useState(false)` et carnet vide au départ (3.3) |
| L'activer demande une authentification réussie | `accept` (3.3) |
| Verrouillé au lancement | `setLocked(value === 'true' && canUse)` (3.3) |
| Verrouillé au retour après **plus de** 30 secondes | `shouldLockOnReturn` (3.2) |
| Code du téléphone en secours | comportement par défaut d'`authenticateAsync` (3.3) |
| Sans biométrie : interrupteur inactif et message | profil (3.7) |
| Préférence gardée sur le téléphone, effacée à la déconnexion | `AsyncStorage`, clé `orbit.lock` (3.3, 3.8) |

**Exemple chiffré.** Le verrouillage est activé.

- 10 h 00 min 00 s : tu passes sur Messages. Orbit note l'instant.
- 10 h 00 min 20 s : tu reviens. 20 secondes, ce n'est pas plus de 30 : pas d'écran verrouillé.
- 10 h 01 min 00 s : tu repars.
- 10 h 01 min 45 s : tu reviens. 45 secondes, c'est plus de 30 : « Orbit est verrouillé ».

Descendre le centre de notifications au-dessus d'Orbit ne compte pas : l'app passe « inactive », pas « en arrière-plan ».

---

## 5. Les tests : `orbit/__tests__/lock-test.ts` (nouveau)

5 tests (134 en tout) sur `shouldLockOnReturn` :

- pas de départ en arrière-plan : pas de verrouillage ;
- 10 secondes : pas de verrouillage ;
- 30 secondes pile : pas de verrouillage (il faut **plus de** 30 secondes) ;
- 31 secondes : verrouillage ;
- 3 heures : verrouillage.

```ts
const now = Date.parse('2026-11-25T10:00:00Z');
const secondsAgo = (seconds: number) => now - seconds * 1000;
```

- `Date.parse('…')` transforme une date écrite en horodatage (partie 1). On fixe un « maintenant » pour que le test donne toujours le même résultat.
- `secondsAgo(31)` donne l'instant 31 secondes plus tôt : `31 * 1000` millisecondes avant `now`.

Face ID lui-même ne se teste pas sur l'ordinateur : il faut le téléphone (partie 7).

---

## 6. Configuration à faire toi-même

### 6.1 Refaire un build, ou recharger ?

C'est la question à te poser à chaque changement.

- **Il faut refaire un build** (`npx expo run:ios --device`) quand on ajoute un **module natif** ou qu'on change la **configuration native** dans `app.json` (un plugin, une permission, une phrase comme `NSFaceIDUsageDescription`). Ces réglages sont écrits *dans* l'app installée au moment du build. Metro ne peut pas les changer après coup.
- **Un rechargement suffit** quand on ne change que du code dans `src/` (écrans, textes, couleurs, logique). Metro envoie le nouveau code à l'app déjà installée : soit tout seul à l'enregistrement, soit en tapant `r` dans le terminal de Metro.

**Pour cette étape : un build est nécessaire, une fois.** On a ajouté `expo-local-authentication` (module natif) et son plugin dans `app.json`. Si tu lances l'ancienne app Orbit sans refaire le build, elle plante à l'ouverture de l'écran connecté avec une erreur du type « Cannot find native module 'ExpoLocalAuthentication' ». Après ce build, toute retouche de `src/` (un texte, une couleur) se recharge sans rebuild.

**Piège constaté le 25 novembre : `run:ios` ne relit pas `app.json` si le dossier `ios/` existe déjà.** Le premier build de cette étape a installé le module, mais l'app compilée n'avait **pas** la phrase `NSFaceIDUsageDescription`. On l'a vérifié en cherchant la clé dans `ios/orbit/Info.plist` : elle n'y était pas. Sans elle, iOS demande le code du téléphone à la place de Face ID. La commande qui réécrit le dossier `ios/` à partir d'`app.json` est **`npx expo prebuild --platform ios`**. Il faut la lancer avant le build, chaque fois qu'on change un plugin ou une permission dans `app.json`.

Le prebuild recrée le projet Xcode : l'**équipe de signature** choisie à l'étape 15 est effacée et il faut la rechoisir (6.2, point 4).

### 6.2 Sur ton iPhone

1. Branche l'iPhone au Mac et déverrouille-le.
2. Dans un premier terminal, dossier `orbit`, lance Metro sur le port 8081 : `npx expo start`. Laisse-le tourner. (Sans Metro sur 8081, l'app affiche « No script URL provided ».)
3. Dans un second terminal, dossier `orbit` : `npx expo prebuild --platform ios`. La commande réécrit le dossier `ios/` avec la phrase Face ID. Vérifie-la : `grep -A1 NSFaceID ios/orbit/Info.plist` doit afficher « Orbit utilise Face ID pour protéger tes abonnements. ».
4. **Équipe de signature** : le prebuild l'a effacée. Ouvre `ios/orbit.xcworkspace` dans Xcode, clique sur le projet **orbit** dans la colonne de gauche, onglet **Signing & Capabilities**, et choisis ton identifiant Apple dans **Team**. Ferme Xcode. (Si `orbit.xcworkspace` n'existe pas encore, lance d'abord le point 5 : il s'arrêtera sur une erreur de signature, et le fichier sera créé.)
5. Toujours dans le second terminal : `npx expo run:ios --device`, puis choisis ton iPhone. La commande compile, installe et ouvre l'app. Si elle propose de démarrer son propre Metro parce que le port 8081 est pris, refuse : celui du premier terminal sert.
5. Vérifie que Face ID est configuré sur l'iPhone : **Réglages > Face ID et code**.

### 6.3 Sur le simulateur iPhone

Le simulateur n'a pas de visage, mais il sait faire semblant :

1. Depuis `orbit` : `npx expo prebuild --platform ios`, puis `npx expo run:ios` (ou `npx expo run:ios --no-bundler` si Metro tourne déjà).
2. Dans la barre de menus du simulateur : **Features > Face ID > Enrolled** (coché). Sans ça, l'interrupteur du profil est grisé avec « Configure Face ID… ».
3. Quand la fenêtre Face ID s'affiche : **Features > Face ID > Matching Face** pour réussir, **Non-matching Face** pour échouer.

### 6.4 Sur l'émulateur Android

1. Démarre l'émulateur depuis Android Studio (**Device Manager** > bouton lecture).
2. Dans l'émulateur : **Settings > Security & privacy > Device unlock > Screen lock**, choisis **PIN** et tape un code. Android exige un code avant d'accepter une empreinte.
3. Toujours dans **Device unlock**, ouvre **Fingerprint Unlock** (le nom varie selon la version d'Android), puis **Add fingerprint**. Quand il demande de poser le doigt : dans la barre d'outils de l'émulateur, **⋯ (Extended controls) > Fingerprint**, puis **Touch Sensor**, plusieurs fois, jusqu'à ce que l'empreinte soit enregistrée.
4. Dossier `orbit` : `npx expo prebuild --platform android`, puis `npx expo run:android`.
5. Pendant la fenêtre d'empreinte d'Orbit, déverrouille avec **Extended controls > Fingerprint > Touch Sensor** (le même doigt, « Finger 1 »).

---

## 7. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (134 tests).

### 7.1 Les manipulations à faire

1. **Activer.** Profil > Sécurité > touche « Verrouiller avec Face ID ». La feuille « Garde tes abonnements pour toi » monte. « Plus tard » : la feuille se ferme, l'interrupteur reste éteint. Recommence, puis « Activer Face ID » : la première fois, iOS demande « Autoriser Orbit à utiliser Face ID ? » ; accepte, regarde le téléphone. L'interrupteur s'allume.
2. **Au lancement.** Ferme complètement Orbit (balaye-la vers le haut dans le sélecteur d'apps), puis rouvre-la. L'écran « Orbit est verrouillé » s'affiche. Touche « Déverrouiller », Face ID te reconnaît, l'accueil apparaît.
3. **Moins de 30 secondes.** Va à l'écran d'accueil du téléphone, reviens dans Orbit après une dizaine de secondes : pas d'écran verrouillé.
4. **Plus de 30 secondes.** Repars, attends au moins 40 secondes, reviens : « Orbit est verrouillé ». Déverrouille : tu retrouves l'écran où tu étais.
5. **Code de secours.** Écran verrouillé, touche « Déverrouiller » en cachant ton visage (main devant la caméra) : après l'échec, l'iPhone propose « Saisir le code ». Tape le code de l'iPhone : l'app se déverrouille.
6. **Annuler.** Touche « Déverrouiller », puis « Annuler » dans la fenêtre du système : l'écran verrouillé reste.
7. **Éteindre.** Profil > touche l'interrupteur allumé : il s'éteint sans demander Face ID. Ferme et rouvre l'app : pas d'écran verrouillé.
8. **Déconnexion.** Rallume le verrouillage, puis « Se déconnecter ». Reconnecte-toi : l'interrupteur est éteint, et fermer puis rouvrir l'app n'affiche pas l'écran verrouillé.
9. **Sans biométrie** (simulateur, **Features > Face ID > Enrolled** décoché, puis revenir dans l'app) : le titre est pâli, l'interrupteur inactif, et le texte dit « Configure Face ID ou une empreinte dans les réglages du téléphone. »
10. **Android** : mêmes manipulations sur l'émulateur, avec l'empreinte (6.4). Les textes disent « Verrouiller avec l'empreinte », « Activer l'empreinte », « Utilise ton empreinte pour voir tes abonnements. ».

### Résultats

| Test | Résultat |
| --- | --- |
| `tsc`, lint, 134 tests | Passent |
| `NSFaceIDUsageDescription` et `USE_BIOMETRIC` dans la configuration finale | Vérifié (`npx expo config --type introspect`) |
| Build de développement sur le simulateur iPhone 18 Pro | Réussi après `prebuild` ; l'app s'ouvre sur l'accueil (voir 7.2) |
| Manipulations 1 à 8 sur iPhone 13 (25 nov.) | Réussies : activation, lancement, moins et plus de 30 s, code de secours, annulation, éteindre, déconnexion ; fenêtres du système en français |
| Manipulation 9 (sans biométrie, simulateur) | Réussie : titre pâli, interrupteur inactif, « Configure Face ID ou une empreinte dans les réglages du téléphone. » |
| Manipulation 10 sur l'émulateur Android Medium_Phone, API 37 (27 nov.), empreinte simulée | Réussie : activation avec la feuille, verrouillage au lancement avec la demande d'empreinte lancée toute seule (étape 16b), annulation sans relance automatique, code de secours, moins de 30 s sans verrouillage, plus de 40 s avec une seule demande, verrouillage éteint après la déconnexion |
| Manipulation 9 sur Android (sans empreinte) | Le texte parlait de Face ID sur Android : corrigé à l'étape 17b (`docs/17b-corrections-appareil.md`), à revérifier |

### 7.2 Sur le simulateur

Le 25 novembre, sur le simulateur iPhone 18 Pro :

- premier build (`npx expo run:ios --no-bundler`) : 0 erreur, l'app s'ouvre sur l'accueil, mais la phrase Face ID manque dans l'app installée (6.1) ;
- après `npx expo prebuild --platform ios` et un second build : 0 erreur, et le fichier `Info.plist` de l'app installée contient « Orbit utilise Face ID pour protéger tes abonnements. » ;
- l'accueil s'affiche sans écran verrouillé, ce qui est attendu : le verrouillage est désactivé par défaut.

Les manipulations avec Face ID (7.1) demandent de toucher l'écran : elles sont à faire par toi.

---

## 8. Ce qui reste à surveiller

- **Aperçu dans le sélecteur d'apps** : quand tu balayes vers le haut pour voir les apps ouvertes, iOS montre une image d'Orbit prise au départ, avec tes abonnements. Le cahier des charges ne demande pas de la masquer.
- **Langue de la fenêtre Face ID** : « Annuler » est fixé par Orbit, les autres boutons sont choisis par le système. Sur l'iPhone, tout s'affiche en français. Sur Android, la langue n'a pas été relevée pendant les tests du 27 nov.
- **Texte de la fenêtre pendant l'activation** : on réutilise « Utilise Face ID pour voir tes abonnements. », faute de texte prévu dans le cahier des charges pour ce moment.
- **iPhone avec Touch ID** (bouton d'accueil, iPhone SE) : le libellé reste « Face ID », comme le prévoient le cahier des charges et la maquette (Face ID sur iPhone, empreinte sur Android). Le verrouillage fonctionne quand même avec le doigt.
- **Écran 5 de la présentation** : la feuille y sera aussi, à l'étape 20.
- **Animations** de la maquette (ligne de scan et anneau pulsé autour de l'icône, cadenas qui s'ouvre, tremblement en cas d'échec) : prévues à l'étape 20.
- **Pourquoi la déconnexion éteint le verrouillage** : c'est la règle du cahier des charges (« la déconnexion la réinitialise »). La préférence est gardée sur le téléphone, pas dans le compte : une autre personne qui se connecte sur le même téléphone ne doit pas hériter de ton réglage. Une fois déconnecté, l'écran Connexion ne montre aucun abonnement, et le mot de passe protège déjà l'accès.
- **Fichier renommé** : la doc 15 parle encore de `reminder-sheet.tsx`. C'est un journal de l'étape 15 ; le guide, lui, est à jour.

---

## 9. Pour l'expliquer à l'oral

« Le verrouillage utilise `expo-local-authentication`. L'app ne voit jamais le visage ni l'empreinte : elle demande au téléphone si c'est bien le propriétaire, et reçoit oui ou non. Tout se passe sur l'appareil, sans serveur.

La préférence est gardée dans `AsyncStorage`, effacée à la déconnexion. Au lancement, si elle est activée et qu'une biométrie est configurée, l'app démarre verrouillée. Pour le retour, on écoute `AppState` : on note l'heure du passage en arrière-plan, et au retour une **fonction pure**, testée, dit si plus de 30 secondes se sont écoulées. On ignore l'état « inactive » et tout ce qui arrive pendant la fenêtre Face ID elle-même, sinon taper son code pourrait reverrouiller l'app.

L'écran verrouillé est une `Modal` pour passer par-dessus tout, y compris le formulaire. Les écrans restent montés dessous : on retrouve son travail après le déverrouillage. L'activation passe par la feuille « expliquer avant de demander », commune avec les notifications, et n'est enregistrée qu'après une authentification réussie. Le code du téléphone sert de secours, c'est le comportement par défaut du système. »

---

## Pour aller plus loin

- `expo-local-authentication` (SDK 58) : https://docs.expo.dev/versions/v58.0.0/sdk/local-authentication/
- `AppState` : https://reactnative.dev/docs/appstate
- `Modal` : https://reactnative.dev/docs/modal
- Builds de développement : https://docs.expo.dev/develop/development-builds/introduction/
