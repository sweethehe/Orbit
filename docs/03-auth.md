# Étape 03 — Compte (F1)

## En une phrase

On peut maintenant créer un compte avec un e-mail et un mot de passe, se connecter, et rester connecté quand on ferme puis rouvre l'app. Tant qu'on n'est pas connecté, l'app n'affiche que les écrans Connexion et Inscription.

C'est la fonctionnalité **F1 — Compte** du cahier des charges. Le bouton de déconnexion sera placé dans l'écran Profil (étape 07). La fonction qui déconnecte, elle, existe déjà.

---

## 1. Les notions à connaître

Les termes des docs précédentes ne sont pas répétés : composant, props, état, hook (doc 01), client Supabase, session, jeton (doc 02).

**Authentification**
Vérifier qui est la personne qui utilise l'app. Chez nous : un e-mail et un mot de passe. Supabase Auth s'en occupe (doc 02, section 1.2).

**Asynchrone, `async` / `await`**
Certaines actions prennent du temps : envoyer une demande à Supabase et attendre la réponse prend quelques dixièmes de seconde. Pendant ce temps, l'app ne doit pas se figer.
- Une fonction marquée `async` peut contenir des attentes.
- `await` veut dire « attends la réponse avant de passer à la ligne suivante ».
- Pendant l'attente, le reste de l'app continue de fonctionner normalement.

C'est comme commander au comptoir d'un café : tu attends ton plat (`await`), mais le café continue de servir les autres clients.

**Promise (promesse)**
Ce que renvoie une fonction `async` : une « promesse » de résultat, qui arrivera plus tard. `Promise<string | null>` se lit « une promesse qui donnera, plus tard, un texte ou rien ».

**Contexte (Context)**
Un moyen de partager une information avec **tous** les écrans sans la passer à la main de composant en composant. Ici, on partage la session : « qui est connecté ? ». On peut le voir comme un panneau d'affichage dans un hall, que chaque écran peut lire.

**Provider (fournisseur)**
Le composant qui *tient* le panneau d'affichage. Tout ce qui est placé à l'intérieur peut lire l'information.

**Route protégée (guard)**
Un écran qui n'est accessible que si une condition est vraie. *Guard* veut dire « garde » : un vigile à l'entrée qui vérifie ta session.

**Groupe de routes `(app)`**
Un dossier dont le nom est entre parenthèses. Il range des écrans ensemble **sans changer leur adresse** : `src/app/(app)/index.tsx` reste l'écran `/`. On s'en sert pour protéger tous les écrans de l'app d'un coup.

**Écouteur d'événement (listener) et abonnement**
« Préviens-moi quand quelque chose se passe ». On s'**abonne** à un événement, comme à une newsletter, et on se **désabonne** quand on n'en a plus besoin.

**Expression régulière (regex)**
Un motif pour vérifier la forme d'un texte. `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` vérifie qu'un e-mail ressemble à `quelquechose@quelquechose.extension`. Pas besoin de savoir les écrire : il suffit de savoir à quoi celle-ci sert.

---

## 2. Ce qui se passe chez Supabase

Tu n'as écrit aucun code « serveur » pour les comptes : Supabase Auth s'en charge. Voici ce qu'il fait, pour comprendre ce qui se passe derrière.

### 2.1 À l'inscription (`signUp`)

1. L'app envoie l'e-mail et le mot de passe à Supabase, par une connexion chiffrée (HTTPS : personne ne peut lire les données en chemin).
2. Supabase vérifie que l'e-mail n'est pas déjà utilisé, et que le mot de passe respecte la longueur minimale (6 caractères, réglable dans **Authentication > Sign In / Providers > Email > Minimum password length**).
3. Il **ne garde pas le mot de passe tel quel**. Il le transforme en une suite de caractères illisible, qu'on ne peut pas retransformer en mot de passe : c'est le **hachage**. Même les personnes qui gèrent Supabase ne peuvent pas lire ton mot de passe.
4. Il crée une ligne dans une table spéciale, `auth.users`, que Supabase gère lui-même. On ne la crée pas dans `schema.sql` : elle existe dans tout projet Supabase. C'est l'`id` de cette ligne que nos tables utilisent dans la colonne `user_id` (doc 02).
5. Comme la confirmation par e-mail est désactivée, il crée tout de suite une **session** et renvoie à l'app un **jeton** : le badge numérique de la doc 02.

### 2.2 À la connexion (`signInWithPassword`)

1. L'app envoie l'e-mail et le mot de passe.
2. Supabase hache le mot de passe reçu de la même façon, et compare le résultat à celui enregistré. S'ils sont identiques, c'est le bon mot de passe.
3. Il renvoie un nouveau jeton.

### 2.3 Le jeton

Le jeton est un long texte signé par Supabase, qui contient notamment ton identifiant et une date d'expiration (une heure par défaut). L'app l'envoie avec chaque demande. La base le lit pour savoir qui demande : c'est ce que renvoie `auth.uid()` dans les règles RLS (doc 02).

Avant qu'il expire, `supabase-js` en demande un nouveau tout seul, grâce au réglage `autoRefreshToken` (doc 02). C'est pour ça qu'on reste connecté des jours entiers sans retaper son mot de passe.

### 2.4 Où le voir dans le tableau de bord

**Authentication > Users** : chaque compte créé apparaît, avec son e-mail, sa date de création et sa dernière connexion. Les mots de passe n'y sont pas visibles, puisqu'ils sont hachés. C'est ici qu'on supprime un compte de test : clique sur les trois points à droite de la ligne, puis **Delete user**. Ses tags et abonnements seront supprimés avec lui, grâce à `on delete cascade` (doc 02).

---

## 3. Comment tout s'enchaîne dans l'app

```
 Ouverture de l'app
        │
        ▼
 Écran de démarrage affiché ── on charge : les polices + la session gardée sur le téléphone
        │
        ▼
 Session trouvée ? ── oui ──► Accueil (et tous les écrans du groupe (app))
        │
       non
        ▼
 Connexion ◄──► Inscription
        │              │
        └──── succès ──┘
               │
               ▼
 Supabase crée une session → le Provider la reçoit → le vigile ouvre (app) → Accueil
```

Après une connexion réussie, aucun code ne dit « va à l'accueil ». C'est automatique : la session change, le vigile de la route le voit, et Expo Router bascule vers l'écran autorisé. À la déconnexion, c'est l'inverse.

---

## 4. Ce qui a été fait

### 4.1 Les fonctions de compte : `orbit/src/lib/auth.ts`

Ce fichier regroupe les trois actions : s'inscrire, se connecter, se déconnecter. Les écrans les appellent sans avoir à connaître les détails de Supabase.

```ts
export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? authErrorMessage(error) : null;
}
```

- `async function signIn(email: string, password: string)` : une fonction asynchrone qui reçoit deux textes.
- `: Promise<string | null>` : elle renverra, plus tard, soit un message d'erreur (un texte), soit `null` si tout va bien.
- `await supabase.auth.signInWithPassword({ email, password })` : on demande à Supabase de vérifier l'e-mail et le mot de passe, et on attend sa réponse.
- `{ email, password }` est un raccourci de `{ email: email, password: password }`.
- `const { error } = …` : la réponse contient plusieurs informations, on ne garde que `error` (déstructuration, vue dans la doc 01).
- `return error ? authErrorMessage(error) : null;` : condition ternaire (doc 01). S'il y a une erreur, on renvoie un message en français. Sinon, `null`.

**Pourquoi renvoyer un message plutôt que l'erreur brute ?**
Les erreurs de Supabase sont en anglais et techniques. La fonction `authErrorMessage`, en bas du fichier, les traduit en phrases compréhensibles :

| Code renvoyé par Supabase | Message affiché |
| --- | --- |
| `invalid_credentials` | E-mail ou mot de passe incorrect. |
| `email_not_confirmed` | Confirmez votre e-mail avant de vous connecter. |
| `user_already_exists`, `email_exists` | Un compte existe déjà avec cet e-mail. |
| `weak_password` | Mot de passe trop faible. Choisissez-en un plus long. |
| `over_request_rate_limit`, `over_email_send_rate_limit` | Trop de tentatives. Réessayez dans quelques minutes. |
| Pas de réponse du serveur | Connexion impossible. Vérifiez votre accès à internet. |
| Autre | Une erreur est survenue. Réessayez. |

On se base sur le **code** de l'erreur et non sur son texte, comme le recommande la doc Supabase : le texte peut changer d'une version à l'autre, le code non.

`switch (error.code) { case '…': … }` : une façon d'écrire « selon la valeur de `error.code`, fais ceci ». Chaque `case` est un cas possible. `default` est le cas « tout le reste ».

`isAuthApiError(error)` vérifie que l'erreur vient bien du serveur Supabase. Si ce n'est pas le cas, c'est en général que le téléphone n'a pas pu joindre Internet.

**L'inscription** suit le même modèle, avec un cas en plus :

```ts
if (!data.session) return 'Compte créé. Confirmez votre e-mail avant de vous connecter.';
```

Si Supabase est réglé pour exiger une confirmation par e-mail, il crée le compte mais ne connecte pas tout de suite (pas de session). On prévient alors l'utilisatrice. Avec le réglage choisi pour Orbit (confirmation désactivée, voir section 5), ce cas n'arrive pas : l'inscription connecte directement.

### 4.2 Les vérifications des champs : `orbit/src/lib/validation.ts`

Avant même d'appeler Supabase, l'app vérifie les champs. Le message apparaît tout de suite, et on évite une demande inutile au serveur.

| Fonction | Règle | Message |
| --- | --- | --- |
| `validateEmail` | Non vide | Saisissez votre e-mail. |
| | Forme `nom@domaine.ext` | Cet e-mail n'est pas valide. |
| `validateNewPassword` | 6 caractères minimum | Le mot de passe doit contenir au moins 6 caractères. |
| `validatePasswordConfirmation` | Identique au mot de passe | Les mots de passe ne correspondent pas. |

Chaque fonction renvoie un message si la règle n'est pas respectée, et rien (`undefined`) sinon.

```ts
return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
```

Les **accents graves** `` ` `` (et non des apostrophes) créent un *gabarit de texte* : `${…}` y insère la valeur d'une variable. Le texte devient « au moins 6 caractères ».

6 caractères est la valeur par défaut de Supabase. Si le minimum est changé dans le tableau de bord, Supabase refusera le mot de passe et l'app affichera « Mot de passe trop faible ».

Ce fichier accueillera aussi, à l'étape 04, les règles du formulaire d'abonnement.

### 4.3 La session partagée : `orbit/src/hooks/use-session.tsx`

Ce fichier crée le « panneau d'affichage » de la session (le contexte), le composant qui le tient (`SessionProvider`) et le hook pour le lire (`useSession`).

```tsx
const SessionContext = createContext<SessionState | null>(null);
```
On crée le contexte. Il contiendra un objet `SessionState` : `session` (la session ou `null`) et `isLoading` (vrai tant qu'on ne sait pas encore).

```tsx
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
```
Deux états : la session, `null` au départ, et `isLoading`, vrai au départ puisqu'on n'a pas encore regardé.

```tsx
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
```
- `useEffect(…, [])` : le tableau vide `[]` veut dire « exécute ce code **une seule fois**, quand le composant apparaît ».
- `supabase.auth.onAuthStateChange(…)` : on s'abonne aux changements de connexion. Supabase appelle notre fonction à chaque événement : au démarrage avec la session gardée sur le téléphone, puis à chaque connexion, déconnexion ou renouvellement du jeton.
- `(_event, newSession) => { … }` : la fonction reçoit le type d'événement et la nouvelle session. Le `_` devant `event` signale « je reçois cette valeur mais je ne m'en sers pas ».
- On range la nouvelle session et on indique que le chargement est terminé.
- `return () => data.subscription.unsubscribe();` : la fonction renvoyée par un `useEffect` s'exécute quand le composant disparaît. On s'y désabonne, pour ne pas laisser un écouteur actif pour rien.

**Pourquoi c'est ce qui permet de « rester connecté »** : à la connexion, Supabase range la session dans AsyncStorage (doc 02, réglage `persistSession`). Au démarrage suivant, le premier événement contient cette session retrouvée sur le téléphone.

```tsx
  return <SessionContext value={{ session, isLoading }}>{children}</SessionContext>;
```
Le Provider affiche ce qu'on a placé dedans (`children`), en mettant la session à disposition de tous.

```tsx
export function useSession(): SessionState {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession doit être utilisé à l'intérieur de SessionProvider');
  return value;
}
```
N'importe quel écran peut écrire `const { session } = useSession();` pour savoir qui est connecté. `use` est la fonction de React 19 qui lit un contexte. Si on l'appelle en dehors du Provider, on obtient un message clair plutôt qu'un bug discret.

### 4.4 Le vigile : `orbit/src/app/_layout.tsx`

Le fichier racine (docs 00 et 01) gagne deux rôles : il fournit la session et il protège les écrans.

```tsx
export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <RootNavigator />
    </SessionProvider>
  );
}
```
Tout est placé à l'intérieur de `SessionProvider` : tous les écrans peuvent donc lire la session.

Le chargement des polices est passé dans `RootNavigator`. L'écran de démarrage attend désormais **deux choses** : les polices, et la session.

```tsx
const ready = (fontsLoaded || fontsError) && !isLoading;
```
« Prêt » veut dire : les polices sont chargées (ou ont échoué), **et** on sait si quelqu'un est connecté. Sans cette attente, l'écran Connexion apparaîtrait une fraction de seconde avant de basculer sur l'accueil.

```tsx
<Stack …>
  <Stack.Protected guard={!!session}>
    <Stack.Screen name="(app)" />
  </Stack.Protected>
  <Stack.Protected guard={!session}>
    <Stack.Screen name="sign-in" />
    <Stack.Screen name="sign-up" />
  </Stack.Protected>
</Stack>
```
- `Stack.Protected` : un groupe d'écrans gardé par un vigile.
- `guard={!!session}` : le premier groupe, toute l'app, n'est accessible que si une session existe. `!!` transforme une valeur en vrai/faux : une session devient `true`, `null` devient `false`.
- `guard={!session}` : le second groupe (Connexion, Inscription) n'est accessible que si **personne** n'est connecté. Une personne connectée ne peut donc pas retomber sur l'écran de connexion.

C'est la méthode recommandée par la documentation d'Expo Router.

### 4.5 Les écrans de l'app rangés dans `(app)`

`index.tsx` (ta maquette d'accueil) et `design-system.tsx` ont été déplacés dans `orbit/src/app/(app)/`. Leurs adresses ne changent pas. Tous les futurs écrans réservés aux personnes connectées (détail, formulaire, profil) iront dans ce dossier et seront protégés automatiquement.

`orbit/src/app/(app)/_layout.tsx` organise ces écrans en pile (doc 00), avec le fond crème.

### 4.6 Les écrans Connexion et Inscription

`orbit/src/app/sign-in.tsx` et `orbit/src/app/sign-up.tsx` suivent le même modèle. Voici les points importants de Connexion :

```tsx
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [errors, setErrors] = useState<Errors>({});
const [formError, setFormError] = useState<string | null>(null);
const [submitting, setSubmitting] = useState(false);
```
L'écran retient cinq informations : ce qui est tapé dans chaque champ, les erreurs de chaque champ, l'erreur générale renvoyée par Supabase, et « est-on en train d'envoyer ? ».

```tsx
async function handleSubmit() {
  const nextErrors: Errors = {
    email: validateEmail(email),
    password: password ? undefined : 'Saisissez votre mot de passe.',
  };
  setErrors(nextErrors);
  setFormError(null);
  if (nextErrors.email || nextErrors.password) return;

  setSubmitting(true);
  setFormError(await signIn(email.trim(), password));
  setSubmitting(false);
}
```
Quand on appuie sur « Se connecter » :
1. On vérifie chaque champ et on affiche les erreurs sous les champs concernés.
2. S'il y a au moins une erreur, `return` arrête la fonction : on n'appelle pas Supabase.
3. Sinon, on passe `submitting` à vrai. Le bouton devient inactif, ce qui évite un double appui.
4. On appelle `signIn` et on attend (`await`). Le message renvoyé (ou `null`) s'affiche en rouge sous les champs.
5. On réactive le bouton.

`email.trim()` retire les espaces au début et à la fin. Un espace tapé par erreur après l'e-mail ne bloque donc pas la connexion.

Réglages utiles sur les champs :

| Prop | Effet |
| --- | --- |
| `keyboardType="email-address"` | Clavier avec `@` en accès direct |
| `autoCapitalize="none"` | Pas de majuscule automatique en début d'e-mail |
| `autoComplete="email"` | Le téléphone propose les e-mails enregistrés |
| `secureTextEntry` | Le mot de passe s'affiche en points |
| `autoComplete="current-password"` / `"new-password"` | Le trousseau du téléphone propose un mot de passe enregistré, ou en suggère un nouveau |

```tsx
<Link href="/sign-up" replace asChild>
  <Pressable style={styles.link}>…</Pressable>
</Link>
```
- `Link` vient d'Expo Router et mène à un autre écran.
- `replace` : l'écran Inscription **remplace** Connexion au lieu de s'empiler par-dessus. On évite ainsi d'accumuler des allers-retours dans l'historique.
- `asChild` : le lien utilise notre `Pressable` comme zone d'appui. La zone fait au moins 44 pixels de haut (`TouchMin`, doc 01).

`keyboardShouldPersistTaps="handled"` sur le `ScrollView` : quand le clavier est ouvert, un appui sur le bouton déclenche le bouton. Sans ça, le premier appui ne ferait que fermer le clavier.

---

## 5. Configuration à faire toi-même

### Désactiver la confirmation par e-mail

Par défaut, Supabase envoie un e-mail de confirmation à chaque inscription. Son serveur d'e-mail gratuit est limité à **2 e-mails par heure**, et le lien de confirmation ouvre une page web, pas l'app. Pour la V1, on désactive cette confirmation : l'inscription connecte directement.

1. Ouvre ton projet sur supabase.com.
2. Menu de gauche : **Authentication** (icône de personnes).
3. Dans la colonne qui apparaît, clique sur **Sign In / Providers**.
4. **Reste sur la page principale.** En haut, dans la partie des réglages généraux, se trouve l'interrupteur **Confirm email**. Désactive-le.
5. Clique sur le bouton **Save** de cette partie.

**Le piège à éviter :** plus bas sur la même page, la liste des fournisseurs (Email, Phone, Google…) ouvre un panneau latéral quand on clique dessus. Le panneau « Email » contient d'autres réglages (longueur minimale du mot de passe, etc.), mais **pas** « Confirm email ». Si ce panneau est ouvert, ferme-le avec la croix en haut à droite pour revenir à la page principale.

**Comment savoir que c'est pris en compte :** inscris-toi dans l'app. Si tu arrives directement sur l'accueil, c'est bon. Si le message « Compte créé. Confirmez votre e-mail… » s'affiche, le réglage n'est pas enregistré.

---

## 6. Vérifier que ça marche

### 6.1 Le code

Depuis le dossier `orbit` :

| Commande | Résultat attendu |
| --- | --- |
| `npx tsc --noEmit` | Aucun message |
| `npx expo lint` | Aucun message d'erreur |

Si `tsc` signale `"/sign-up" is not assignable…` juste après avoir créé un écran, lance une fois `npx expo start`. Expo met alors à jour la liste des écrans connus de TypeScript.

### 6.2 Dans l'app

Lance `npx expo start` et ouvre l'app avec Expo Go.

| Action | Résultat attendu |
| --- | --- |
| Ouvrir l'app sans être connectée | Écran **Connexion** |
| Appuyer sur « Se connecter » avec les champs vides | « Saisissez votre e-mail. » et « Saisissez votre mot de passe. » sous les champs |
| Appuyer sur « Pas encore de compte ? Inscription » | Écran **Inscription** |
| S'inscrire avec deux mots de passe différents | « Les mots de passe ne correspondent pas. » |
| S'inscrire avec un mot de passe de 3 caractères | « Le mot de passe doit contenir au moins 6 caractères. » |
| S'inscrire correctement | L'accueil (ta maquette) s'affiche |
| Fermer complètement Expo Go et rouvrir l'app | L'accueil s'affiche directement : on est resté connecté |
| Dans Supabase, **Authentication > Users** | Ton nouveau compte apparaît |

Le test « se déconnecter, puis se reconnecter » sera fait à l'étape 07, quand le bouton de déconnexion existera.

### 6.3 Ce qui a été vérifié (29 octobre 2026)

| Test | Résultat |
| --- | --- |
| Ouverture sans être connectée | Écran Connexion affiché (simulateur iPhone) |
| Inscription d'un compte | Redirection vers l'accueil (testé par toi) |
| Fermeture complète d'Expo Go puis réouverture | Accueil affiché directement : la session est bien gardée |
| « Se connecter » avec les champs vides | Messages d'erreur affichés sous les champs (testé par toi) |
| Erreurs renvoyées par Supabase (mauvais mot de passe, e-mail déjà utilisé) et mots de passe différents | Messages affichés (testé par toi le 29/10, après la déconnexion de l'étape 07) |

---

## 7. Ce qui reste à surveiller

- **Le clavier peut masquer le bas du formulaire** sur les petits écrans. Les champs et le bouton sont placés en haut de l'écran pour l'éviter, et on peut faire défiler le formulaire.
- **Pas de mot de passe oublié ni de connexion Google ou Apple** : le cahier des charges les met hors périmètre V1.
- **Testé uniquement sur simulateur iPhone**, pas encore sur Android.
- **Si la confirmation par e-mail est réactivée un jour**, l'inscription affichera « Compte créé. Confirmez votre e-mail… ». Ça fonctionnera, avec la limite de 2 e-mails par heure.

---

## Pour aller plus loin

- Authentification avec Expo Router : https://docs.expo.dev/router/advanced/authentication/
- `signUp` : https://supabase.com/docs/reference/javascript/auth-signup
- `onAuthStateChange` : https://supabase.com/docs/reference/javascript/auth-onauthstatechange
- Codes d'erreur Supabase Auth : https://supabase.com/docs/guides/auth/debugging/error-codes
- Connexion par mot de passe : https://supabase.com/docs/guides/auth/passwords
- `TextInput` (React Native 0.88) : https://reactnative.dev/docs/textinput
