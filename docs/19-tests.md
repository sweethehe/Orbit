# Étape 19 — Les tests de composant et de bout en bout

## En une phrase

Orbit a maintenant les trois sortes de tests demandées par la checklist du projet final : des tests unitaires (déjà faits), deux tests de composant qui affichent un vrai morceau d'écran (`TextField` et l'état hors-ligne de l'étape 18), et un test de bout en bout qui pilote l'app entière sur un simulateur avec Maestro (connexion, ajout, liste, suppression, F1, F2, F3 et F7).

Cette étape ne change rien de visible dans l'app. Elle ajoute des tests, et cinq étiquettes invisibles (`testID`) que le test de bout en bout utilise pour trouver des champs.

---

## 1. Les notions à connaître

### 1.1 Trois sortes de tests

Un test est un petit programme qui vérifie qu'un autre programme fait ce qu'on attend. Il répond « réussi » ou « échoué », et dit pourquoi.

On distingue les tests par **la taille du morceau vérifié** :

| Sorte | Ce qu'on vérifie | Outil dans Orbit | Durée |
| --- | --- | --- | --- |
| Unitaire | une fonction seule, sans écran | Jest | quelques millisecondes |
| De composant | un morceau d'écran, sans téléphone | Jest + React Native Testing Library | une fraction de seconde |
| De bout en bout | l'app entière, sur un simulateur, avec le vrai serveur | Maestro | une à deux minutes |

Une analogie avec une voiture : le test unitaire vérifie une pièce sur l'établi (une bougie). Le test de composant vérifie un élément monté, sur un banc d'essai (le tableau de bord allume bien le voyant). Le test de bout en bout est un essai sur route : quelqu'un prend le volant et fait un trajet complet.

Plus le test est grand, plus il ressemble à la vraie vie, mais plus il est lent et fragile (le réseau, le serveur, le simulateur peuvent le faire échouer sans que le code soit en cause). C'est pourquoi on en a beaucoup de petits (151 unitaires et de composant) et un seul grand.

### 1.2 Afficher un composant sans téléphone : le « test renderer »

Dans l'app, React Native transforme tes composants en vrais éléments iOS ou Android. Dans un test, il n'y a pas de téléphone. Un **test renderer** (« moteur d'affichage de test ») les transforme à la place en un **arbre en mémoire** : une liste de boîtes emboîtées, avec leurs textes et leurs réglages.

Analogie : au lieu de construire la maison, on dessine le plan. On peut vérifier sur le plan qu'il y a bien une porte dans la cuisine, sans poser une seule brique.

Rien n'est dessiné : pas de couleur, pas de pixel. On vérifie **ce qui est présent** (un texte, un bouton) et **ce qui se passe** quand on le touche.

### 1.3 React Native Testing Library

C'est une bibliothèque qui s'appuie sur le test renderer et donne des outils **du point de vue de l'utilisatrice** :

- `render(...)` : affiche un composant dans l'arbre en mémoire.
- `screen` : « l'écran » du test, sur lequel on cherche des éléments.
- Les **requêtes** (queries) pour chercher un élément comme le ferait une personne : par son texte (`getByText`), par son titre de champ (`getByLabelText`), par son rôle (`getByRole('button', { name: 'Réessayer' })`).
- `userEvent` : simule un doigt qui touche ou une personne qui tape.

Sa règle : chercher les éléments comme une personne les voit (un texte, un bouton), pas par des détails internes. Si on renomme une variable, le test ne casse pas. Si le texte affiché change, il casse, et c'est voulu.

`getBy…` et `queryBy…` : deux façons de chercher.

- `getByText('Pas de connexion')` : « trouve ce texte ». S'il n'y est pas, le test échoue tout de suite.
- `queryByText('Pas de connexion')` : « cherche ce texte, et dis-moi s'il n'y est pas ». Il rend « rien » au lieu d'échouer. On l'utilise pour vérifier qu'un texte est **absent**.

### 1.4 Les « matchers » : `expect(...).toBe...`

Déjà vus dans la doc 04 avec `expect(A).toEqual(B)`. La bibliothèque en ajoute pour les écrans :

- `expect(élément).toBeOnTheScreen()` : l'élément est affiché.
- `expect(élément).not.toBeOnTheScreen()` : il ne l'est pas. `not` inverse le test.
- `expect(fonction).toHaveBeenCalledTimes(1)` : la fonction a été appelée une fois exactement.

### 1.5 Une fausse fonction : `jest.fn()`

`jest.fn()` crée une **fonction espion** : elle ne fait rien, mais elle note chaque fois qu'on l'appelle. On la donne à un composant à la place de la vraie action (recharger les données), puis on demande : « as-tu été appelée ? ». Analogie : un compteur posé sur une porte, qui compte les passages.

### 1.6 Maestro et le scénario

**Maestro** est un outil en ligne de commande, installé sur le Mac (pas dans `package.json`). Il lit un **scénario** (en anglais *flow*) écrit en YAML, et l'exécute sur un simulateur ou un émulateur : il ouvre l'app, touche les boutons, tape du texte, et vérifie ce qui s'affiche. Il ne lit pas le code : il voit l'écran comme VoiceOver ou TalkBack, par les textes et les libellés d'accessibilité.

**YAML** : un format de fichier texte pour décrire des listes et des réglages. Chaque ligne qui commence par `- ` est une étape de la liste. L'indentation (les espaces en début de ligne) dit ce qui appartient à quoi, comme dans un sommaire.

### 1.7 Le `testID`

Un `testID` est une **étiquette invisible** posée sur un élément. Elle n'apparaît pas à l'écran et n'est pas lue par VoiceOver. Elle sert uniquement aux outils de test, qui peuvent dire « touche l'élément qui porte l'étiquette `sign-in-email` ». Pour Maestro, c'est un `id` : un `accessibilityIdentifier` sur iOS, un identifiant de vue sur Android.

Analogie : le numéro d'inventaire collé sous une chaise. Les invités ne le voient pas, mais le déménageur s'en sert pour être sûr de prendre la bonne.

On ne s'en sert qu'en dernier recours, quand le texte ne suffit pas à désigner un élément sans ambiguïté (partie 4.4).

### 1.8 Une variable passée au lancement

Le scénario a besoin de l'e-mail et du mot de passe du compte de test. On ne les écrit pas dans le fichier, qui part sur GitHub. On écrit `${EMAIL}` et `${PASSWORD}` : des **trous** que Maestro remplit au lancement avec les valeurs données dans la commande (`-e EMAIL=…`).

### 1.9 Une expression régulière (regex)

Maestro compare les textes avec des **expressions régulières** : des modèles de texte. Deux symboles servent ici :

- `.*` veut dire « n'importe quelle suite de caractères ». `Test Maestro, .*` reconnaît « Test Maestro, 5,00 € par mois, prélevé aujourd'hui ».
- `|` veut dire « ou ». `Connexion|Abonnements` reconnaît l'un ou l'autre.

Certains caractères ont un sens spécial, comme `?`. Pour chercher un vrai point d'interrogation, on le précède d'une barre : `\?`.

---

## 2. Les paquets ajoutés

Installés avec la commande de la documentation Expo, depuis `orbit/` :

```
npx expo install @testing-library/react-native test-renderer --dev
```

- `npx expo install` choisit des versions compatibles avec le SDK 58.
- `--dev` les range dans `devDependencies` : des outils pour le développement, qui ne partent jamais dans l'app installée sur le téléphone.

| Paquet | Version | Rôle |
| --- | --- | --- |
| `@testing-library/react-native` | 14.1.0 | React Native Testing Library (1.3) : `render`, `screen`, les requêtes, `userEvent`, les matchers comme `toBeOnTheScreen` |
| `test-renderer` | 1.3.1 | le moteur d'affichage de test (1.2), dont la bibliothèque a besoin |

**Pourquoi `test-renderer` et pas `react-test-renderer` ?** L'ancien moteur, `react-test-renderer`, est abandonné : il ne fonctionne pas avec React 19 (doc Expo « Unit testing »). La version 14 de la bibliothèque s'appuie sur `test-renderer`. Sa documentation donne une version de `test-renderer` pour chaque version de React : **1.3 pour React 19.3**, celle d'Orbit. On l'a vérifié dans le tableau de la doc installée (`node_modules/@testing-library/react-native/docs/guides/migration-v14.md`) et dans `node_modules/test-renderer/package.json`, qui accepte React de 19.0 à 19.3.

**Ce qui était déjà là** : `jest` (le lanceur de tests), `jest-expo` (les réglages de Jest pour une app Expo, avec les modules natifs remplacés par des doublures), `@types/jest` (les types de `describe`, `it`, `expect` pour TypeScript). Le réglage `"jest": { "preset": "jest-expo" }` de `package.json` et `"types": ["jest"]` de `tsconfig.json` sont ceux recommandés par Expo : rien à changer.

**Ce qu'on n'a pas ajouté** : `@testing-library/jest-native`, souvent cité dans les vieux tutoriels. Les matchers sont maintenant inclus dans la bibliothèque : il suffit d'importer quelque chose depuis `@testing-library/react-native` (doc « Jest matchers »).

`package-lock.json` change aussi : il note les versions exactes installées. On a vérifié qu'il n'ajoute que ces deux paquets et leurs petites dépendances, sans mettre à jour autre chose.

---

## 3. Le choix des deux composants

Proposés et validés le 30 nov. avant d'écrire le code :

1. **`TextField` affiche le message d'erreur reçu à la place de l'aide.** C'est le champ de tous les formulaires. Si l'erreur ne s'affichait plus, l'utilisatrice ne comprendrait pas pourquoi « Ajouter l'abonnement » ne fait rien.
2. **`LoadFailure` montre « Pas de connexion » sans réseau, l'erreur serveur sinon, et « Réessayer » relance le chargement.** C'est l'état hors-ligne de l'étape 18, exigé par la checklist.

**Écarté : le formulaire d'abonnement.** La roadmap le proposait. Mais pour l'afficher dans un test, il faudrait simuler Supabase (les tags), le routeur (`router.back`), les toasts, les rappels et le budget. Le test vérifierait surtout nos doublures. Le message « Indique un montant, par ex. 9,99. » est déjà vérifié par `validation-test.ts`, et son affichage passe par `TextField`, testé ici.

Ces deux composants n'ont besoin que du **thème** : ils lisent leurs couleurs avec `useTheme()`. On les place donc dans le vrai `ThemeProvider`.

---

## 4. Ce qui a été fait

| Fichier | Changement |
| --- | --- |
| `orbit/package.json`, `orbit/package-lock.json` | les deux paquets de la partie 2 |
| `orbit/__tests__/text-field-test.tsx` | nouveau : test de composant de `TextField` (2 cas) |
| `orbit/__tests__/load-failure-test.tsx` | nouveau : test de composant de `LoadFailure` (2 cas) |
| `orbit/.maestro/ajout-abonnement.yaml` | nouveau : le scénario de bout en bout |
| `orbit/src/app/sign-in.tsx` | `testID` sur les champs E-mail et Mot de passe |
| `orbit/src/app/(app)/subscription-form.tsx` | `testID` sur les champs Nom du service et Prix |
| `orbit/src/components/confirm-dialog.tsx` | `testID` sur le bouton qui confirme |
| `orbit/README.md` | section « Tests » avec les commandes |

### 4.1 Le test de `TextField` : `orbit/__tests__/text-field-test.tsx`

Le nom finit par `-test.tsx` : c'est ce que `jest-expo` reconnaît comme un fichier de test. Il finit par `.tsx` et non `.ts`, parce qu'il contient du JSX (`<TextField … />`).

```tsx
import { render, screen } from '@testing-library/react-native';

import { TextField } from '@/components/text-field';
import { ThemeProvider } from '@/hooks/use-theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
```

- On importe `render` et `screen` de la bibliothèque, le composant testé, et le `ThemeProvider`.
- `jest.mock(...)` : remplace AsyncStorage par une doublure (doc 17). Pourquoi ? Le `ThemeProvider` lit le thème choisi dans AsyncStorage. Dans Jest, il n'y a pas de téléphone, donc pas de vraie mémoire : sans doublure, la lecture plante. La doublure est fournie par le paquet AsyncStorage lui-même (`jest/async-storage-mock`) : une mémoire vide, en JavaScript.

```tsx
const LABEL = 'Site du service (optionnel)';
const HELP = 'On récupère l’icône du site. Sans lien, on garde l’initiale.';
const ERROR = 'Ajoute le domaine complet, par ex. deezer.com.';
```

Les trois textes du vrai champ « Site » du formulaire. On a pris ce champ parce qu'il a à la fois une aide et un message d'erreur : on peut vérifier que l'erreur **remplace** l'aide.

```tsx
describe('<TextField />', () => {
  it('affiche l’aide sous le champ tant qu’il n’y a pas d’erreur', async () => {
    await render(<TextField label={LABEL} help={HELP} />, { wrapper: ThemeProvider });

    expect(screen.getByLabelText(LABEL)).toBeOnTheScreen();
    expect(screen.getByText(HELP)).toBeOnTheScreen();
  });
```

- `describe('<TextField />', () => { … })` : un groupe de tests, avec un titre.
- `it('…', async () => { … })` : un test. `async` parce qu'on va attendre l'affichage (doc 03 pour `async`/`await`).
- `await render(<TextField … />, { wrapper: ThemeProvider })` : affiche le champ, **enveloppé** dans le `ThemeProvider`. `wrapper` veut dire « emballage » : la bibliothèque place le composant à l'intérieur, comme dans l'app. `await` est obligatoire depuis la version 14 : l'affichage de React 19 se fait en plusieurs temps, et on attend qu'il soit fini.
- `screen.getByLabelText(LABEL)` : cherche le champ de saisie par son titre, comme VoiceOver le lirait (`TextField` pose `aria-label={label}` sur le `TextInput`).
- `screen.getByText(HELP)` : cherche le texte d'aide.

```tsx
  it('remplace l’aide par le message d’erreur reçu', async () => {
    await render(<TextField label={LABEL} help={HELP} error={ERROR} />, { wrapper: ThemeProvider });

    expect(screen.getByText(ERROR)).toBeOnTheScreen();
    expect(screen.queryByText(HELP)).not.toBeOnTheScreen();
  });
});
```

- On donne cette fois `error={ERROR}`, comme le fait le formulaire quand la saisie est fausse.
- L'erreur doit être affichée (`getByText`), et l'aide absente (`queryByText` + `not`, partie 1.3).

**Le test sait-il voir une panne ?** Un test qui réussit toujours ne prouve rien. On a donc cassé `TextField` exprès, le temps d'une commande : on a remplacé `{error ? (` par `{help ? (`, pour que l'aide passe avant l'erreur. Résultat : `1 failed, 1 passed`, le second cas a échoué. On a ensuite remis le fichier d'origine (vérifié avec `git diff`, vide).

### 4.2 Le test de `LoadFailure` : `orbit/__tests__/load-failure-test.tsx`

Mêmes imports, avec `userEvent` en plus, et la même doublure d'AsyncStorage.

```tsx
  it('sans réseau, affiche « Pas de connexion » et recharge au toucher de « Réessayer »', async () => {
    const onRetry = jest.fn();
    const user = userEvent.setup();
    await render(<LoadFailure offline onRetry={onRetry} />, { wrapper: ThemeProvider });
```

- `const onRetry = jest.fn()` : une fonction espion (1.5). Dans l'app, `onRetry` relance le chargement des abonnements. Ici, on veut seulement savoir si le bouton l'appelle.
- `userEvent.setup()` : prépare un « doigt » virtuel. Il simule toute la séquence d'un vrai toucher (le doigt se pose, puis se lève), alors que l'outil plus ancien, `fireEvent`, n'appelle que l'action. La doc recommande `userEvent`.
- `<LoadFailure offline onRetry={onRetry} />` : `offline` seul veut dire `offline={true}`, l'état sans réseau.

```tsx
    expect(screen.getByText('Pas de connexion')).toBeOnTheScreen();
    expect(screen.queryByText('Impossible de charger tes abonnements.')).not.toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
```

- Le titre hors-ligne est là, le titre de l'erreur serveur ne l'est pas : c'est la règle de l'étape 18 (deux états distincts).
- `screen.getByRole('button', { name: 'Réessayer' })` : cherche **un bouton** dont le nom est « Réessayer ». Notre `Button` porte `role="button"`, et son nom est son texte. C'est la requête préférée de la bibliothèque : elle vérifie en même temps que VoiceOver annoncera bien un bouton.
- `await user.press(...)` : touche le bouton. `await`, car le toucher prend un petit temps.
- `expect(onRetry).toHaveBeenCalledTimes(1)` : le rechargement a été demandé une fois.

```tsx
  it('avec du réseau, affiche l’erreur serveur et non « Pas de connexion »', async () => {
    await render(<LoadFailure offline={false} onRetry={jest.fn()} />, { wrapper: ThemeProvider });

    expect(screen.getByText('Impossible de charger tes abonnements.')).toBeOnTheScreen();
    expect(screen.queryByText('Pas de connexion')).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeOnTheScreen();
  });
```

L'autre moitié de la règle : avec du réseau, c'est l'erreur serveur, avec elle aussi « Réessayer ».

`LoadFailure` annonce son message à VoiceOver avec `AccessibilityInfo.announceForAccessibility`. Dans Jest, `jest-expo` remplace déjà ce module du téléphone par une doublure : rien à faire.

### 4.3 Le scénario Maestro : `orbit/.maestro/ajout-abonnement.yaml`

Le dossier `.maestro/` est celui que la documentation Maestro et Expo utilisent. Le point au début du nom le cache dans le Finder (pas dans VS Code).

**L'en-tête**

```yaml
appId: ${APP_ID}
name: Ajouter puis supprimer un abonnement
---
```

- `appId` : l'identifiant de l'app à ouvrir. Il n'est pas le même sur les deux systèmes : `com.its-enoraaa.orbit` sur iOS, `com.itsenoraaa.orbit` sur Android (le tiret est interdit sur Android, doc 17b). On le passe donc au lancement, comme le montrent les pages iOS et Android de la doc Maestro.
- `name` : le titre affiché pendant le test.
- `---` : sépare l'en-tête de la liste des étapes.

**Ouvrir l'app**

```yaml
- launchApp

- extendedWaitUntil:
    visible: "Se connecter|Profil"
    timeout: 60000
```

- `launchApp` : ferme l'app si elle tournait, puis l'ouvre.
- `extendedWaitUntil` : attend qu'un texte apparaisse, ici le bouton « Se connecter » (pas connectée) ou l'onglet « Profil » (connectée), au plus 60 000 millisecondes (une minute). Pourquoi si long ? Le build de développement télécharge le code JavaScript depuis Metro à chaque ouverture, ce qui peut prendre plusieurs secondes.

**Partir de l'écran Connexion**

```yaml
- runFlow:
    when:
      visible: "Profil"
    commands:
      - tapOn: "Profil"
      - scrollUntilVisible:
          element: "Se déconnecter"
      - tapOn: "Se déconnecter"
      - extendedWaitUntil:
          visible: "Connexion"
          timeout: 10000
```

- `runFlow` avec `when` : un bloc d'étapes **conditionnel**. Il ne s'exécute que si l'onglet « Profil » est à l'écran, donc si l'app est déjà connectée.
- Dans ce cas : onglet Profil, défilement jusqu'à « Se déconnecter », toucher, attendre l'écran Connexion.

Pourquoi une condition **positive** (« Profil est là ») et pas « Connexion n'est pas là » ? La première version disait « si Connexion n'est pas visible ». Sur l'émulateur Android, la condition a été vérifiée pendant l'écran de démarrage d'Orbit : pas de « Connexion », donc le scénario a cru l'app connectée et a cherché « Profil » sur l'écran Connexion (partie 6). Avec la condition positive, un écran de passage ne lance jamais la déconnexion. Au pire, si l'app était connectée et que la condition tombe pendant une transition, le scénario s'arrête sur le champ E-mail introuvable, sans rien écrire dans un compte. Pour la même raison, la première attente cherche « Se connecter » et « Profil », deux éléments qu'on ne voit qu'une fois l'écran vraiment affiché.

Pourquoi se déconnecter ? L'app peut être restée connectée avec ton compte de démo. Sans cette déconnexion, le test ajouterait son abonnement dans le mauvais compte. Le scénario part ainsi toujours du même point, quel que soit l'état laissé par la séance précédente.

On n'a pas pris l'option `clearState` de Maestro (effacer toutes les données de l'app) : d'après sa doc, sur iOS elle **réinstalle** l'app, ce qui n'est pas prévu pour un build de développement.

**Se connecter**

```yaml
- tapOn:
    id: "sign-in-email"
- inputText: ${EMAIL}
- tapOn:
    id: "sign-in-password"
- inputText: ${PASSWORD}
- tapOn: "Se connecter"
- extendedWaitUntil:
    visible: "Ajouter un abonnement"
    timeout: 15000
```

- `tapOn: id: "sign-in-email"` : touche le champ qui porte cette étiquette (partie 4.4).
- `inputText: ${EMAIL}` : tape l'e-mail donné au lancement.
- `tapOn: "Se connecter"` : touche le bouton par son texte.
- On attend le bouton « + » de l'accueil, dont le libellé est « Ajouter un abonnement ». 15 secondes, pour laisser le temps au serveur.

**Ajouter « Test Maestro »**

```yaml
- tapOn: "Ajouter un abonnement"
- extendedWaitUntil:
    visible: "Nouvel abonnement|Enregistrer le mot de passe.*|Save Password.*"
    timeout: 10000
- runFlow:
    when:
      visible: "Enregistrer le mot de passe.*|Save Password.*"
    commands:
      - tapOn: "Plus tard|Not Now"
- extendedWaitUntil:
    visible: "Nouvel abonnement"
    timeout: 10000
- extendedWaitUntil:
    visible:
      id: "subscription-name"
    timeout: 10000
- tapOn:
    id: "subscription-name"
- inputText: "Test Maestro"
- tapOn:
    id: "subscription-price"
- inputText: "5"
- tapOn: "Ajouter l’abonnement"
```

- `tapOn: "Ajouter un abonnement"` : deux éléments portent ce nom sur l'accueil vide, le bouton de l'état vide et le « + » rond. Les deux appellent la même fonction, `openForm`, qui ouvre le formulaire (`index.tsx`). Peu importe celui que Maestro touche.
- La première attente et le `runFlow` : après une connexion, iOS peut afficher sa fenêtre « Enregistrer le mot de passe ? » par-dessus l'app. La première attente s'arrête dès que le formulaire *ou* cette fenêtre apparaît (le `|` veut dire « ou »). Si la fenêtre est là, le `runFlow` touche « Plus tard » (« Not Now » en anglais). Sur Android, la fenêtre n'existe pas : le bloc est sauté. Le `.*` remplace l'espace et le « ? » du titre, parce qu'iOS y met une espace insécable (partie 8.5).
- Les deux `extendedWaitUntil` suivants : le formulaire s'ouvre en **modale** (`presentation: 'modal'`), une feuille qui monte du bas avec une animation. Sans attente, Maestro cherchait le champ pendant que la feuille montait encore, et s'arrêtait sur « Element not found » (premier essai sur iOS, 30 nov.). La doc Maestro ne donne pas de délai d'attente pour `tapOn` ; elle conseille une attente explicite avant de toucher. On attend d'abord le titre « Nouvel abonnement », puis le champ (`visible:` avec `id:`). Les deux attentes aident aussi à comprendre un échec : si la première échoue, le formulaire ne s'est pas ouvert ; si seule la seconde échoue, il est ouvert mais le champ n'est pas trouvé.

On ne remplit que les deux champs obligatoires. La fréquence reste « Mensuel » et la date « Aujourd'hui », les valeurs par défaut. Le prix est « 5 » et non « 4,99 » : le clavier numérique du simulateur n'a pas toujours la virgule, selon la langue du téléphone ; un nombre entier évite ce piège.

**Le voir dans la liste**

```yaml
- extendedWaitUntil:
    visible: "Test Maestro, .*"
    timeout: 15000
```

C'est la vérification principale du test. La ligne de l'accueil a un libellé d'accessibilité complet (`spokenLabel`, doc 08b) : « Test Maestro, 5,00 € par mois, prélevé aujourd'hui ». `.*` accepte n'importe quelle fin (1.9). Le toast « Test Maestro ajouté · … » ne correspond pas : il n'a pas de virgule après le nom. On vérifie donc bien **la liste**, et pas seulement le toast.

**Fermer la feuille des rappels, si elle s'ouvre**

```yaml
- runFlow:
    when:
      visible: "Ne rate plus aucun prélèvement"
    commands:
      - tapOn: "Plus tard"
```

Après un premier ajout, Orbit propose les rappels (étape 15), seulement si le téléphone n'a encore jamais répondu. Sur un simulateur où tu as déjà testé les notifications, elle ne s'ouvre pas. D'où la condition : on touche « Plus tard » seulement si elle est là.

**Supprimer, pour laisser le compte propre**

```yaml
- waitForAnimationToEnd
- tapOn: "Test Maestro, .*"
- extendedWaitUntil:
    visible: "Supprimer"
    timeout: 10000
- tapOn: "Supprimer"
- assertVisible: 'Supprimer Test Maestro \?'
- tapOn:
    id: "confirm-dialog-confirm"
- extendedWaitUntil:
    notVisible: "Test Maestro, .*"
    timeout: 15000
```

- `waitForAnimationToEnd` : quand le compte n'a qu'un abonnement, la ligne glisse un instant pour montrer le geste (doc 12). On attend qu'elle soit immobile avant de la toucher.
- On ouvre la fiche. Elle arrive avec une animation et charge l'abonnement avant d'afficher ses boutons : on attend « Supprimer », pour la même raison que le formulaire.
- On touche « Supprimer » en bas, on vérifie que la fenêtre de confirmation affiche « Supprimer Test Maestro ? » (`\?` : le vrai point d'interrogation, 1.9).
- On confirme avec le bouton qui porte l'étiquette `confirm-dialog-confirm`.
- L'app revient seule à la liste. On attend que la ligne disparaisse : la suppression est faite sur le serveur. Le toast « Annuler » apparaît ; le scénario ne le touche pas.

### 4.4 Les `testID` ajoutés, et pourquoi

Maestro trouve la plupart des éléments par leur texte. Cinq éléments ne pouvaient pas être désignés sans ambiguïté :

| Fichier | Élément | `testID` | Pourquoi le texte ne suffit pas |
| --- | --- | --- | --- |
| `sign-in.tsx` | champ E-mail | `sign-in-email` | le titre « E-mail » au-dessus et le champ portent le même texte ; toucher le titre ne place pas le curseur dans le champ |
| `sign-in.tsx` | champ Mot de passe | `sign-in-password` | même raison |
| `subscription-form.tsx` | champ Nom du service | `subscription-name` | même raison |
| `subscription-form.tsx` | champ Prix | `subscription-price` | même raison |
| `confirm-dialog.tsx` | bouton de confirmation | `confirm-dialog-confirm` | la fenêtre de confirmation est posée **par-dessus** la fiche : le « Supprimer » du bas de la fiche est encore là, derrière. Deux éléments s'appellent « Supprimer » |

Pour les champs, `TextField` n'a pas changé. Il transmet déjà au `TextInput` tous les réglages qu'il ne connaît pas (le `...rest`, vu en doc 01). On écrit donc simplement le `testID` là où l'écran crée le champ :

```tsx
          <TextField
            label="E-mail"
            testID="sign-in-email"
            value={email}
```

Pour la fenêtre de confirmation, le `testID` est posé dans le composant lui-même, sur le bouton de droite :

```tsx
          <Pressable
            role="button"
            testID="confirm-dialog-confirm"
            aria-disabled={busy}
```

Le même nom sert pour toutes les confirmations (supprimer un abonnement, vider la liste, supprimer le compte) : une seule est ouverte à la fois.

Un `testID` ne se voit pas, n'est pas lu par VoiceOver ni TalkBack, et ne change rien au comportement. Les noms sont en anglais, comme le reste du code.

---

## 5. Règles appliquées

- **Pas de mot de passe dans le dépôt.** Le scénario n'a que `${EMAIL}` et `${PASSWORD}`. Les valeurs sont tapées au lancement (partie 7.4).
- **Un compte de test dédié**, pas le compte de démo (choix validé le 30 nov.). Si le test s'arrête au milieu, l'abonnement « Test Maestro » reste dans le compte de test, pas dans les données de la soutenance.
- **Le test se nettoie** : ce qu'il ajoute, il le supprime. Exemple : avant le test, le compte de test a 0 abonnement et un total de 0,00 € ; pendant, 1 abonnement à 5,00 € ; après, de nouveau 0 et 0,00 €.
- **Les tests de composant utilisent les vrais textes** de l'app (cahier des charges et étape 18), pas des textes inventés. Si un libellé change, le test le signale.

---

## 6. Les tests en chiffres

`npm test` : **153 tests dans 13 fichiers**, tous réussis (149 avant cette étape, plus les 4 cas de composant). Les deux nouveaux fichiers tournent en moins de 2 secondes.

`npx tsc --noEmit` et `npx expo lint` : sans erreur.

Le scénario Maestro : fichier YAML valide (lu sans erreur, 28 étapes). Premier essai sur le simulateur iOS le 30 nov. : la connexion passe, puis échec sur le champ Nom du service (« Element not found »), touché pendant l'animation du formulaire. Corrigé par les attentes de la partie 4.3 : le scénario passe ensuite en entier sur le simulateur iOS. Émulateur Android, premier essai : échec sur `sign-in-email`. L'arbre des éléments enregistré par Maestro (`~/.maestro/tests/<date>/`) montre les deux champs sans identifiant : l'app installée était encore le build Release de l'étape 18, compilé avant les `testID` (piège de la partie 7.1). Après réinstallation du build de développement, second essai : les champs ont bien leur identifiant, mais échec sur « Profil ». Le journal de l'émulateur montre qu'**Expo Go** tournait en arrière-plan avec une ancienne copie d'Orbit : quand Maestro a fermé Orbit pour la relancer, Expo Go est passé au premier plan 0,3 seconde, et la première attente a lu son écran. La condition « Connexion n'est pas visible » a ensuite été vérifiée pendant l'écran de démarrage du vrai Orbit. Corrigé : condition positive sur « Profil » (partie 4.3), et Expo Go à fermer avant le test (partie 8.5).

Troisième essai, sur les deux : **Android réussi en entier**. iOS échoue juste après l'ouverture du formulaire : la fenêtre système « Enregistrer le mot de passe ? » le recouvre. Le scénario la ferme maintenant avec « Plus tard » (partie 4.3). Quatrième essai sur iOS : nouvel échec, l'arbre des éléments montre pourtant la fenêtre ; son titre contient une espace insécable avant « ? », que le texte cherché ne reconnaissait pas (partie 8.5). Corrigé par `.*`. Cinquième essai sur le simulateur iOS : **réussi en entier**. Le scénario est donc passé sur l'émulateur Android et sur le simulateur iOS.

---

## 7. Configuration à faire toi-même

### 7.1 Faut-il un nouveau build ?

**Non, pour le build de développement.** Tout ce qui change est du JavaScript (les `testID`) ou n'entre pas dans l'app :

- les `testID` sont dans `src/` : Metro les envoie à l'app déjà installée, à la prochaine ouverture ;
- React Native Testing Library et `test-renderer` ne servent qu'à Jest, sur le Mac ;
- Maestro est un programme du Mac, qui pilote l'app de l'extérieur.

**Deux cas demandent quand même une installation :**

1. **L'émulateur Android a le build Release de l'étape 18** (doc 18, partie 8.2). Un build Release contient le code de l'époque, sans les `testID`. Remets le build de développement : `npx expo run:android --port 8082` depuis `orbit/`.
2. **Un build Release** (iPhone, ou plus tard l'étape 22) ne contient les `testID` que s'il est refait après cette étape.

### 7.2 Installer Maestro sur le Mac

D'après la page « How to install Maestro CLI » de la doc Maestro :

1. Ouvre un **nouveau** terminal (pour qu'il lise ton `~/.zshrc`).
2. Vérifie Java : `java -version`. Maestro demande Java 17 ou plus. Tu dois voir `openjdk version "25…"` : c'est le Java d'Android Studio, réglé dans `~/.zshrc` (`JAVA_HOME`) à l'étape 18.
3. Installe Maestro :
   ```
   curl -fsSL "https://get.maestro.mobile.dev" | bash
   ```
   `curl` télécharge le script d'installation, `| bash` l'exécute. Il installe Maestro dans `~/.maestro/` et ajoute son dossier au `PATH` (la liste des dossiers où le terminal cherche les commandes).
4. **Ferme et rouvre le terminal**, pour que le nouveau `PATH` soit lu.
5. Vérifie : `maestro --version`. Un numéro de version doit s'afficher.

Autre méthode, avec Homebrew (même page) :

```
brew tap mobile-dev-inc/tap
brew trust --formula mobile-dev-inc/tap/maestro
brew install mobile-dev-inc/tap/maestro
```

Xcode et ses outils en ligne de commande sont déjà installés (tu fais `npx expo run:ios`) : rien à ajouter pour iOS. Pour Android, Maestro passe par `adb`, déjà utilisé avec l'émulateur.

### 7.3 Créer le compte de test

1. Dans l'app (simulateur), si tu es connectée : Profil > **Se déconnecter**.
2. Sur Connexion, touche **Crée ton compte**.
3. Prénom « Test », nom « Maestro », une adresse e-mail que tu peux lire, et un mot de passe **différent** de tes autres mots de passe. Astuce : avec Gmail, ton adresse suivie de `+orbittest` avant le `@` arrive dans ta boîte, et Supabase la voit comme un autre compte.
4. Si l'app affiche « Compte créé. Confirme ton e-mail avant de te connecter. », ouvre l'e-mail de Supabase et touche le lien.
5. Connecte-toi une fois à la main pour vérifier. Ne charge pas les exemples : le compte doit rester vide.
6. Le **verrouillage Face ID doit rester désactivé** sur ce compte (partie 8.3).
7. Note l'e-mail et le mot de passe dans ton gestionnaire de mots de passe, **jamais** dans un fichier du projet.

### 7.4 Taper les identifiants sans les laisser dans l'historique

Le terminal garde un historique des commandes (flèche du haut). Une commande avec `-e PASSWORD=monmotdepasse` y resterait en clair. On les fait donc taper dans des variables du terminal, le mot de passe sans l'afficher :

```
read "EMAIL?E-mail du compte de test : "
read -s "PASSWORD?Mot de passe : "
echo
```

- `read "EMAIL?…"` : affiche la question après le `?`, et range ta réponse dans la variable `EMAIL` du terminal (syntaxe de zsh, le terminal du Mac).
- `-s` : *silent*, les caractères tapés ne s'affichent pas.
- `echo` : passe juste à la ligne après la saisie cachée.

Les variables vivent jusqu'à la fermeture du terminal. Dans la commande de lancement, `"$EMAIL"` et `"$PASSWORD"` les remplacent par leur valeur.

Attention : pendant le test, Maestro affiche chaque étape, et le texte tapé peut y apparaître, mot de passe compris. C'est une raison de plus pour utiliser un compte de test dédié.

---

## 8. Lancer les tests et vérifier que ça marche

### 8.1 Les tests unitaires et de composant

Depuis `orbit/` :

```
npm test
```

Tu dois voir à la fin : `Test Suites: 13 passed, 13 total` et `Tests: 153 passed, 153 total`. Pour ne lancer que les deux tests de composant :

```
npx jest __tests__/text-field-test.tsx __tests__/load-failure-test.tsx
```

### 8.2 Le test de bout en bout sur le simulateur iOS

1. Démarre le simulateur, avec le build de développement d'Orbit installé (celui des étapes 15 à 18).
2. **Terminal 1**, dossier `orbit/` : `npx expo start --port 8082`. Metro doit tourner pendant tout le test : le build de développement lui redemande le code à chaque ouverture. Prends le même port que celui du build (8082 dans les docs précédentes).
3. Ouvre Orbit une fois à la main : l'app doit s'afficher normalement, sans écran rouge. Ferme les éventuels bandeaux jaunes d'avertissement en bas de l'écran (ils pourraient cacher « Ajouter l'abonnement »).
4. **Terminal 2**, dossier `orbit/` : tape les identifiants (7.4), puis :
   ```
   maestro test -e APP_ID=com.its-enoraaa.orbit -e EMAIL="$EMAIL" -e PASSWORD="$PASSWORD" .maestro/ajout-abonnement.yaml
   ```
5. **Ne touche plus au simulateur** pendant le test.

Si un simulateur et un émulateur tournent en même temps, Maestro peut demander lequel utiliser. Pour le désigner toi-même, cherche son identifiant avec `xcrun simctl list devices booted` (simulateur) ou `adb devices` (émulateur), puis mets `--device <identifiant>` **avant** `test` : `maestro --device <identifiant> test …`.

### 8.3 Le test de bout en bout sur l'émulateur Android

1. Démarre l'émulateur. Si l'app installée est le build Release de l'étape 18, remets le build de développement : `npx expo run:android --port 8082` (7.1).
2. **Terminal 1** : Metro tourne (`npx expo start --port 8082`), comme pour iOS.
3. Ouvre Orbit à la main une fois. Si tu vois un écran rouge « Unable to load script », l'émulateur ne trouve pas Metro (souvent après un redémarrage de l'émulateur). Relie-les avec `adb reverse tcp:8082 tcp:8082`, puis rouvre l'app.
4. **Terminal 2** :
   ```
   maestro test -e APP_ID=com.itsenoraaa.orbit -e EMAIL="$EMAIL" -e PASSWORD="$PASSWORD" .maestro/ajout-abonnement.yaml
   ```
   Seul `APP_ID` change : l'identifiant Android, sans tiret.

### 8.4 Ce que tu dois voir

Dans le terminal, Maestro affiche la liste des étapes du scénario. Chacune est marquée au fur et à mesure : en cours, réussie, ou ignorée (un bloc `runFlow` dont la condition est fausse). À la fin, un résumé dit si le scénario a réussi.

Sur le simulateur, l'app bouge toute seule, en une à deux minutes :

1. Orbit se ferme et se rouvre.
2. Si elle était connectée : onglet Profil, défilement, « Se déconnecter ».
3. Écran Connexion : l'e-mail s'écrit, puis des points pour le mot de passe, puis « Se connecter ».
4. Accueil vide « Rien en orbite pour l'instant », puis le formulaire « Nouvel abonnement » s'ouvre.
5. « Test Maestro » et « 5 » s'écrivent, puis « Ajouter l'abonnement ».
6. Retour à l'accueil : le toast « Test Maestro ajouté · prochain prélèvement le … », la ligne « Test Maestro » avec le badge « Aujourd'hui » et 5,00 €. La ligne glisse un instant.
7. Peut-être la feuille « Ne rate plus aucun prélèvement », fermée par « Plus tard ».
8. La fiche de Test Maestro s'ouvre, « Supprimer », la fenêtre « Supprimer Test Maestro ? », « Supprimer ».
9. Retour à l'accueil vide, avec le toast de suppression et son « Annuler ».

### 8.5 Les pièges

- **Metro arrêté** : l'app reste sur un écran blanc ou rouge, et la première attente (60 s) échoue. Relance `npx expo start --port 8082`.
- **Le menu de développement** (Cmd + D sur le simulateur, secousse ou Cmd + M sur Android) : s'il est ouvert, il cache l'app et Maestro ne trouve rien. Ne l'ouvre pas pendant le test ; s'il est ouvert, ferme-le avant de lancer.
- **Les bandeaux d'avertissement jaunes ou rouges** du mode développement, en bas de l'écran : ils peuvent recouvrir un bouton. Ferme-les avant le test.
- **Face ID activé** : si l'app s'ouvre sur « Orbit est verrouillé », Maestro ne sait pas valider Face ID et le test échoue dès le début. Déverrouille (simulateur : Features > Face ID > Matching Face) et désactive le verrouillage dans Profil, ou déconnecte-toi avant de lancer : la déconnexion remet le verrouillage à zéro (doc 16). Le scénario se déconnecte lui-même, mais seulement après l'ouverture, donc après l'écran verrouillé.
- **La fenêtre « Enregistrer le mot de passe ? » d'iOS** après la connexion : c'est une fenêtre du système, posée par-dessus l'app. Tant qu'elle est ouverte, Maestro ne voit qu'elle. Elle n'est pas apparue au premier essai sur le simulateur, puis elle est apparue au suivant, par-dessus le formulaire. Le scénario la ferme maintenant lui-même avec « Plus tard » (« Not Now » si le simulateur est en anglais), juste après l'ouverture du formulaire. Piège dans le piège : dans le titre, l'espace avant « ? » est une *espace insécable* (une espace qui interdit le retour à la ligne, de règle en français avant « ? »). Pour la machine, c'est un autre caractère qu'une espace ordinaire : le texte « Enregistrer le mot de passe \? » ne correspondait donc pas. Le scénario cherche maintenant « Enregistrer le mot de passe.* », qui accepte n'importe quelle suite après « passe ».
- **Un test arrêté au milieu** laisse « Test Maestro » dans le compte de test. Supprime-le à la main avant de relancer : avec deux lignes « Test Maestro », la dernière vérification échouerait.
- **Expo Go ouvert en arrière-plan** (vu sur l'émulateur Android) : quand Maestro relance Orbit, Expo Go peut passer au premier plan un instant, avec sa propre copie d'Orbit, et tromper la première attente. Ferme-le avant le test : `adb shell am force-stop host.exp.exponent` (Android), ou balaye-le hors de la liste des apps ouvertes (simulateur iOS : Cmd + Shift + H deux fois).
- **Pas de réseau** : le test parle au vrai serveur Supabase. Sans réseau, il échoue à la connexion.
- **Android récent** : la page Android de la doc Maestro cite les versions d'Android prises en charge jusqu'à l'API 34, et annonce les suivantes. Ton émulateur est en API 37. Si Maestro n'arrive pas à piloter l'émulateur, crée-en un en API 34 dans Android Studio (Device Manager), installe Orbit dessus avec `npx expo run:android --port 8082`, et relance.

### 8.6 Autre possibilité : un build Release

Expo conseille, pour les tests de bout en bout, un build Release (doc Expo « E2E tests ») : il contient le code, donc il n'a besoin ni de Metro ni du menu de développement, et il n'a pas de bandeaux d'avertissement. Simulateur iOS : `npx expo run:ios --configuration Release` ; émulateur Android : `npx expo run:android --variant release`. Le build est plus long (plusieurs minutes), et il remplace le build de développement. Pour le jour de la soutenance, c'est la méthode la plus sûre.

---

## 9. Ce qui reste à surveiller

- **Le scénario Maestro dépend de l'état du compte de test et du téléphone.** Il est passé sur l'émulateur Android et le simulateur iOS (partie 6). S'il s'arrête au milieu, « Test Maestro » peut rester dans le compte : le supprimer à la main avant de relancer. Une nouvelle fenêtre du système (autre version d'iOS ou d'Android) peut aussi le bloquer : l'arbre des éléments de `~/.maestro/tests/<date>/` montre alors ce qui était à l'écran.
- Les deux tests de composant vérifient la présence des textes, pas leurs couleurs : le test renderer ne dessine rien (1.2). Les couleurs se vérifient à l'œil, à l'audit (étape 21).
- Un seul test de bout en bout. D'autres parcours (pause, filtre, Statistiques) ne sont vérifiés qu'à la main.
- `npx expo lint` ne relit que `src/` : les fichiers de `__tests__/` ne sont vérifiés que par TypeScript.

---

## 10. Pour l'expliquer à l'oral

**« Nous avons trois sortes de tests, du plus petit au plus grand. »**

1. **Le test unitaire vérifie une fonction seule.** « La prochaine échéance d'un abonnement du 31 janvier tombe le 28 février, puis le 31 mars. » Le test donne la date d'origine et la date du jour, et compare le résultat de `nextBillingDate` (`billing-test.ts`). Pas d'écran, pas de serveur : des millisecondes, et le même résultat à chaque fois. Orbit en a 149, sur les calculs d'argent, de dates, les rappels, le hors-ligne.

2. **Le test de composant vérifie un morceau d'écran, sans téléphone.** « Sans réseau, l'écran affiche "Pas de connexion" et pas l'erreur serveur, et toucher "Réessayer" relance le chargement. » On affiche `LoadFailure` dans un écran en mémoire, on cherche les textes et le bouton comme le ferait une personne, et on touche le bouton avec un doigt simulé (`load-failure-test.tsx`). Le second vérifie qu'un champ affiche son message d'erreur à la place de l'aide (`text-field-test.tsx`). Outil : React Native Testing Library, avec Jest. Une fraction de seconde.

3. **Le test de bout en bout vérifie un parcours complet, sur un simulateur, avec le vrai serveur.** « Je me connecte, j'ajoute un abonnement, je le vois dans la liste, je le supprime. » Maestro ouvre la vraie app, touche les boutons, tape le texte et lit l'écran, comme une utilisatrice (`.maestro/ajout-abonnement.yaml`). Il vérifie que tout tient ensemble : les écrans, la navigation, Supabase et la RLS. C'est le plus proche de la réalité, mais le plus lent (une à deux minutes) et le plus fragile : un réseau lent peut le faire échouer.

**Pourquoi autant de petits et un seul grand ?** Les petits sont rapides et disent exactement ce qui est cassé. Le grand dit seulement « le parcours ne marche plus », mais il attrape ce que les petits ne voient pas : un bouton mal relié, un écran qui ne se recharge pas.

Questions probables :

- « Pourquoi ne pas tester le formulaire en test de composant ? » → Il dépend de Supabase, du routeur et des toasts : il faudrait tout simuler. Sa validation est couverte par un test unitaire, l'affichage de l'erreur par le test de `TextField`, et le formulaire entier par le test de bout en bout (partie 3).
- « Où est le mot de passe du test de bout en bout ? » → Nulle part dans le dépôt : il est donné au lancement, et c'est un compte de test dédié (parties 5 et 7.4).
- « À quoi servent les `testID` ? » → Partie 4.4 : désigner un élément quand son texte est ambigu ; invisibles pour l'utilisatrice.
- « Comment savez-vous qu'un test sait échouer ? » → On a cassé `TextField` exprès : le test a échoué (partie 4.1).

---

## Pour aller plus loin

- Expo, tests unitaires avec Jest (SDK 58) : https://docs.expo.dev/develop/unit-testing/
- Expo, tests de bout en bout et builds Release : https://docs.expo.dev/guides/using-e2e/
- React Native Testing Library, démarrage : https://oss.callstack.com/react-native-testing-library/docs/start/quick-start
- React Native Testing Library, passage à la version 14 (`await render`, `test-renderer`) : https://oss.callstack.com/react-native-testing-library/docs/start/migration-v14
- La doc de la bibliothèque est aussi installée avec elle : `orbit/node_modules/@testing-library/react-native/docs/`
- Maestro, installation : https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli
- Maestro avec React Native (`testID`) : https://docs.maestro.dev/get-started/supported-platform/react-native
- Maestro, variables passées au lancement : https://docs.maestro.dev/maestro-flows/flow-control-and-logic/parameters-and-constants
- Maestro, étapes conditionnelles (`runFlow` et `when`) : https://docs.maestro.dev/maestro-flows/flow-control-and-logic/conditions
- Maestro, pages iOS et Android (choix de l'appareil, `APP_ID`) : https://docs.maestro.dev/get-started/supported-platform/ios et https://docs.maestro.dev/get-started/supported-platform/android
