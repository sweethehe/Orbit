# Étape 17 — La suppression du compte

## En une phrase

Dans le Profil, **« Supprimer mon compte »** efface pour de bon ton compte Orbit, tes abonnements et tes tags sur le serveur, puis vide le téléphone (rappels, préférences) et te ramène sur Connexion.

Cette fonctionnalité n'est pas dans le cahier des charges d'origine : elle est exigée par la checklist du projet final. Ses textes ont été validés le 26 novembre et ajoutés au cahier des charges, dans F9 (Profil).

---

## 1. Les notions à connaître

Déjà vus : session et jeton (docs 03 et 4.2 du guide), RLS (doc 02), `on delete cascade` (doc 02), `AsyncStorage` (doc 08b), toast (doc 12), `Modal` et fenêtre de confirmation (doc 12), notifications programmées (doc 15).

**Clé publique et clé secrète**
Supabase donne deux sortes de clés au projet. La **clé publique** (`sb_publishable_…`) est dans l'app : n'importe qui peut la lire en démontant l'app, et ce n'est pas grave, car elle ne permet que ce que la RLS autorise. La **clé secrète** (`sb_secret_…`) passe **au-dessus** de la RLS : elle peut tout lire, tout modifier, tout supprimer. Elle ne doit jamais sortir du serveur.

Analogie : la clé publique, c'est le badge de l'immeuble, qui n'ouvre que ton propre casier. La clé secrète, c'est le passe-partout du gardien.

**Pourquoi l'app ne peut pas supprimer le compte elle-même**
La documentation Supabase dit que `auth.admin.deleteUser()` « demande une clé `service_role` » (l'ancien nom de la clé secrète) et qu'il faut l'appeler « seulement sur un serveur ». L'app n'a que la clé publique, et c'est voulu. Il faut donc quelqu'un, côté serveur, qui détient le passe-partout.

**Edge Function**
Un petit programme qui tourne **sur les serveurs de Supabase**, pas sur le téléphone. L'app l'appelle par son nom, comme on sonne à un guichet. Il est écrit en TypeScript, mais il tourne avec **Deno** (un cousin de Node.js), d'où une façon d'importer un peu différente (`npm:…`). Il reçoit d'office la clé secrète du projet : personne ne la tape, personne ne la voit.

**Jeton de session (JWT)**
Quand tu te connectes, Supabase te donne un jeton : une longue suite de caractères qui dit « c'est le compte n° 8f3a… », **signée** par Supabase. La signature, c'est comme le tampon officiel sur une carte d'identité : si quelqu'un change un seul caractère du jeton, le tampon ne correspond plus, et le serveur le voit. L'app joint ce jeton à chaque appel au serveur.

**Code HTTP (200, 401, 404, 405, 500)**
Chaque réponse d'un serveur commence par un nombre qui résume ce qui s'est passé. `200` : ça a marché. `401` : « je ne sais pas qui tu es » (pas de jeton, ou faux jeton). `404` : « ça n'existe pas ici » (par exemple une fonction pas encore déployée). `405` : « pas avec cette méthode ». `500` : « le serveur a eu un problème ».

**Suppression en cascade**
Déjà vue à l'étape 02 : chaque tag et chaque abonnement porte `user_id … references auth.users (id) on delete cascade`. Quand la ligne du compte disparaît de `auth.users`, la base supprime **d'elle-même** toutes les lignes qui pointent vers elle. Analogie : quand on démolit une maison, on enlève aussi sa boîte aux lettres.

---

## 2. Les solutions comparées, et le choix

| Solution | Analogie (une banque) | Pour | Contre |
| --- | --- | --- | --- |
| **A. Edge Function** avec `auth.admin.deleteUser()` | Un employé derrière un guichet. Il garde le passe-partout dans son coffre. Il lit ta carte, et ne détruit que le dossier écrit dessus. | Méthode recommandée par la doc. La clé secrète reste chez Supabase, fournie d'office. Le jeton est vérifié avant que le code ne tourne. | Il faut déployer une fonction. |
| **B. Fonction SQL** (`delete from auth.users where id = auth.uid()`) | Une porte dérobée dans la salle des archives, qui ouvre avec les droits du directeur. | Rien à déployer, une ligne de SQL. | Aucune des pages lues ne la documente. Elle efface le compte sans passer par le service des comptes de Supabase. Une erreur dans ses droits donnerait les droits du directeur à tout le monde. |
| **C. À la main** (Authentication > Users) | Tu écris à la banque, quelqu'un le fera un jour. | Aucun code. | Pas depuis l'app : la checklist n'est pas remplie. |
| **D. Faux effacement** (bannir le compte, ou le marquer « supprimé ») | Le dossier reste dans les archives, avec un post-it. | — | La doc dit que ce n'est pas une suppression : le compte peut encore se connecter, et les données restent. |

**Choix : A, l'Edge Function.** C'est la méthode que la documentation Supabase recommande. Les deux règles de sécurité sont tenues :

1. **La clé secrète n'est ni dans l'app, ni dans le dépôt.** Supabase la donne d'office à la fonction (dans `SUPABASE_SECRET_KEYS`). Tu n'as même pas de secret à ajouter.
2. **On ne peut supprimer que son propre compte.** L'identifiant du compte est lu **dans le jeton**, qui est vérifié, et jamais dans ce que l'app envoie. Le compte B ne peut donc pas supprimer le compte A : il faudrait le jeton de A, signé par Supabase.

**Ce qui est fait où :**

| Qui | Fait quoi |
| --- | --- |
| L'app | demande confirmation, appelle la fonction avec le jeton, puis annule les rappels, efface les préférences, déconnecte |
| La plateforme Supabase | refuse tout appel sans jeton valide (`401`), avant même la fonction |
| L'Edge Function | lit l'identifiant dans le jeton, supprime ce compte avec la clé secrète |
| La base de données | supprime en cascade les tags et les abonnements du compte |

---

## 3. Ce que l'on voit à l'écran

**En bas du Profil**, sous « Se déconnecter » : un bouton rouge pâle **« Supprimer mon compte »**, puis « Orbit 1.0.0 ».

**La fenêtre de confirmation** (même modèle que « Vider la liste ? ») :

> **Supprimer ton compte ?**
> C'est définitif. Ton compte, tes abonnements et tes tags seront effacés, et tes rappels annulés. Ça ne résilie rien chez les services.
> [Annuler] [Supprimer]

- « Annuler » ferme la fenêtre, rien ne change.
- « Supprimer » se grise pendant la demande. La fenêtre ne se ferme plus : la demande est déjà partie, la fermer ferait croire qu'on l'a arrêtée.

**Réussite** : l'écran Connexion apparaît, avec en haut un encadré **« Ton compte a été supprimé. »** Le thème revient à Auto.

**Échec** (pas de réseau, serveur injoignable, fonction absente) : la fenêtre se ferme, tu restes sur le Profil, et le toast d'erreur dit **« Ton compte n'a pas été supprimé. Vérifie ta connexion, puis réessaie. »** Il n'a pas de bouton « Réessayer » : il relancerait une action définitive sans repasser par la confirmation.

---

## 4. Ce qui a été fait

| Fichier | Rôle |
| --- | --- |
| `orbit/supabase/functions/delete-account/index.ts` (nouveau) | l'Edge Function : supprime le compte de la personne qui appelle |
| `orbit/src/lib/auth.ts` | `deleteAccount` : appelle la fonction, puis nettoie le téléphone et déconnecte ; le message pour Connexion |
| `orbit/src/app/(app)/(tabs)/profile.tsx` | le bouton, la fenêtre de confirmation, le toast d'erreur |
| `orbit/src/app/sign-in.tsx` | l'encadré « Ton compte a été supprimé. » |
| `orbit/src/hooks/use-theme.tsx` | `resetPreference` : remet le thème sur Auto |
| `orbit/tsconfig.json` | exclut le code de la fonction de la vérification des types de l'app |
| `orbit/__tests__/delete-account-test.ts` (nouveau) | 3 tests de `deleteAccount` |
| `orbit/supabase/tests/delete-account-test.mjs` (nouveau) | le test à deux comptes, contre le vrai serveur |

### 4.1 L'Edge Function : `orbit/supabase/functions/delete-account/index.ts`

```ts
import { withSupabase } from 'npm:@supabase/server@1';

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return Response.json({ error: 'method_not_allowed' }, { status: 405 });
    if (!ctx.userClaims) return Response.json({ error: 'unauthorized' }, { status: 401 });

    const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(ctx.userClaims.id);
    if (error) return Response.json({ error: 'delete_failed' }, { status: 500 });

    return Response.json({ deleted: true });
  }),
};
```

Ligne par ligne :

- `import { withSupabase } from 'npm:@supabase/server@1'` : on prend l'outil officiel de Supabase pour les Edge Functions. `npm:` dit à Deno d'aller le chercher sur npm, le grand magasin de bibliothèques JavaScript. `@1` : la version 1, sans changement cassant.
- `export default { fetch: … }` : la forme qu'attend Supabase. `fetch` est la fonction lancée à chaque appel ; elle reçoit la demande et rend une réponse.
- `withSupabase({ auth: 'user' }, async (req, ctx) => { … })` : un **emballage** autour de notre code. `auth: 'user'` veut dire « seulement une personne connectée ». Avant de lancer notre code, il vérifie la signature du jeton. Si le jeton manque ou est faux, il répond `401` tout seul, et notre code ne tourne pas. Sinon, il nous donne :
  - `req` : la demande reçue ;
  - `ctx` (« contexte ») : ce dont on a besoin, déjà prêt.
- `if (req.method !== 'POST') return … 405` : on n'accepte que la méthode `POST`, celle qui sert à « faire une action ». `!==` veut dire « différent de ». Une simple visite de l'adresse (méthode `GET`) ne supprime rien.
- `if (!ctx.userClaims) return … 401` : `ctx.userClaims` contient ce que dit le jeton (identifiant, e-mail). Avec `auth: 'user'`, il est toujours rempli ; la ligne est une ceinture de sécurité, et elle rassure TypeScript, qui sinon dirait « il pourrait être vide ».
- `ctx.supabaseAdmin` : un client Supabase muni de la **clé secrète**, créé par l'emballage. C'est le passe-partout. Il reste dans la fonction, sur le serveur.
- `.auth.admin.deleteUser(ctx.userClaims.id)` : supprime le compte dont l'identifiant est **celui du jeton**. On ne lit **jamais** le corps de la demande (`req.json()`). Même si quelqu'un envoie `{ "user_id": "celui-d-un-autre" }`, ce texte est ignoré.
- `const { error } = await …` : `await` attend la réponse du service des comptes. Comme partout dans Orbit, la réponse a un champ `error`, vide si tout va bien.
- `Response.json({ deleted: true })` : la réponse renvoyée à l'app, avec le code `200` par défaut.

**Pas de CORS, pas de secret à ajouter.** Le CORS est un mécanisme des navigateurs web ; l'emballage s'en occupe de toute façon. La clé secrète, l'adresse du projet et les clés publiques de signature sont fournies d'office à la fonction.

### 4.2 L'appel depuis l'app : `orbit/src/lib/auth.ts`

```ts
export async function deleteAccount(): Promise<void> {
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) throw new Error(DELETE_ACCOUNT_ERROR);

  // Le compte n'existe plus : un échec du nettoyage local ne doit pas empêcher la déconnexion.
  await scheduleNotifications([]);
  await clearPreferences().catch(() => {});
  signInNotice = ACCOUNT_DELETED_NOTICE;
  // « local » : la session est déjà effacée côté serveur avec le compte, il reste à l'oublier ici.
  await supabase.auth.signOut({ scope: 'local' });
}
```

- `supabase.functions.invoke('delete-account', { method: 'POST' })` : sonne au guichet nommé `delete-account`. **`supabase-js` joint tout seul le jeton de la session** à la demande. On n'envoie aucun identifiant, aucun corps : il n'y a rien à falsifier.
- `if (error) throw new Error(…)` : si la demande échoue, pour n'importe quelle raison (pas de réseau, code `401`, `404`, `500`), on **lance une alarme** (`throw`). La fonction s'arrête là : **rien n'est touché sur le téléphone**. C'est la règle « en cas d'échec, rien n'est supprimé ».
- `await scheduleNotifications([])` : reprogrammer « une liste vide » de rappels, c'est annuler tous les rappels déjà programmés. On passe par la même file d'attente que d'habitude (doc 15), pour qu'une reprogrammation en cours ne remette pas des rappels juste après.
- `clearPreferences().catch(() => {})` : efface les préférences (voir plus bas). `.catch(() => {})` veut dire « si ça échoue, ne fais rien ». Pourquoi avaler l'erreur ? Le compte est déjà supprimé sur le serveur. Si le nettoyage du téléphone ratait, il faut quand même se déconnecter, et ne pas afficher « Ton compte n'a pas été supprimé », qui serait faux.
- `signInNotice = ACCOUNT_DELETED_NOTICE` : on laisse un mot pour l'écran Connexion (4.4).
- `supabase.auth.signOut({ scope: 'local' })` : déconnecte **ce téléphone**. `scope: 'local'` : la session est déjà effacée côté serveur avec le compte. Il reste à l'oublier ici. La déconnexion déclenche le garde de navigation (guide 6.2), qui affiche Connexion tout seul.

```ts
async function clearPreferences(): Promise<void> {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter((key) => key.startsWith('orbit.')));
}
```

- `getAllKeys()` : la liste de toutes les étiquettes du carnet du téléphone.
- `.filter((key) => key.startsWith('orbit.'))` : on garde seulement celles qui commencent par `orbit.`. Toutes les préférences d'Orbit sont nommées ainsi : `orbit.theme`, `orbit.reminders`, `orbit.reminders.offers`, `orbit.lock`, `orbit.swipeHintSeen`. Une préférence ajoutée plus tard (la présentation vue, étape 20) sera effacée aussi, sans toucher à ce code.
- `multiRemove(…)` : efface toutes ces étiquettes d'un coup.
- La session Supabase est rangée sous un autre nom (`sb-…-auth-token`) : c'est `signOut` qui l'efface.

### 4.3 Le Profil : `orbit/src/app/(app)/(tabs)/profile.tsx`

Deux mémoires (states) de plus : `confirmingDelete` (la fenêtre est-elle ouverte ?) et `deletingAccount` (la demande est-elle en cours ?).

```tsx
  async function confirmDeleteAccount() {
    setDeletingAccount(true);
    try {
      await deleteAccount();
    } catch {
      setDeletingAccount(false);
      setConfirmingDelete(false);
      showToast({ message: DELETE_ACCOUNT_ERROR, error: true });
      return;
    }
    resetPreference();
  }
```

- `setDeletingAccount(true)` : grise « Supprimer » (`busy` de `ConfirmDialog`), pour éviter un double appui.
- `try { … } catch { … }` : on essaie ; si `deleteAccount` lance son alarme, on atterrit dans `catch`. Là : on dégrise, on ferme la fenêtre, on affiche le toast d'erreur (`error: true` lui donne son style d'erreur), et `return` arrête tout.
- `resetPreference()` : en cas de réussite seulement. Le thème choisi est effacé du carnet, mais l'app l'avait encore en mémoire. On la remet sur Auto, pour qu'elle corresponde au carnet.

```tsx
          <Button label="Supprimer mon compte" variant="danger" onPress={() => setConfirmingDelete(true)} />
```

- `variant="danger"` : le style rouge pâle déjà prévu par `Button` dans le thème. Aucune couleur n'est écrite ici.

```tsx
        onRequestClose={() => {
          if (!deletingAccount) setConfirmingDelete(false);
        }}>
```

- `onRequestClose` : ce qui se passe quand on appuie sur le bouton retour d'Android. Pendant la demande, rien. Même chose pour « Annuler ».

### 4.4 Le message sur Connexion : `orbit/src/lib/auth.ts` et `orbit/src/app/sign-in.tsx`

Problème : après la suppression, l'écran Profil **disparaît** avec la session. Il ne peut pas afficher « Ton compte a été supprimé. » lui-même. Il laisse donc un mot dans `auth.ts`, que Connexion lit en arrivant :

```ts
let signInNotice: string | null = null;

export function getSignInNotice(): string | null {
  return signInNotice;
}
```

- `let` (et pas `const`) : la valeur change. `string | null` : un texte, ou rien.
- `signIn` et `signUp` remettent `signInNotice = null` : le mot ne sert qu'une fois, jusqu'à la connexion suivante.

```tsx
  const [notice] = useState(getSignInNotice);
```

- `useState(getSignInNotice)` : on donne la **fonction** (sans parenthèses). React l'appelle une seule fois, à l'arrivée sur l'écran, et garde le résultat. `[notice]` : on ne prend que la valeur, on n'a pas besoin de la changer.
- L'encadré utilise `colors.bubble` et `colors.bubbleInk`, les couleurs déjà prévues pour les messages (comme « Les notifications sont coupées dans les réglages. »). `role="alert"` : VoiceOver et TalkBack le lisent.

### 4.5 `orbit/tsconfig.json`

```json
  "exclude": ["node_modules", "babel.config.js", "metro.config.js", "jest.config.js", "android", "ios", "supabase/functions"]
```

- `npx tsc --noEmit` vérifie tous les fichiers `.ts` du dossier. Le code de la fonction tourne chez Supabase, avec Deno et des imports `npm:` que l'app ne connaît pas : TypeScript le signalerait en erreur. On l'exclut.
- Écrire `exclude` **remplace** la liste héritée d'Expo (`node_modules`, `ios`, `android`…). On la recopie, sinon `tsc` irait vérifier tous les fichiers de `node_modules`.
- `npx expo lint` ne regarde que `src/` : rien à changer.

---

## 5. Règles appliquées

| Règle | Où |
| --- | --- |
| La clé secrète n'est ni dans l'app ni dans le dépôt | fournie d'office à la fonction (4.1) |
| On ne supprime que son propre compte | identifiant lu dans le jeton vérifié (4.1) |
| Tags et abonnements supprimés avec le compte | `on delete cascade`, `schema.sql` |
| Confirmation qui dit que c'est définitif | fenêtre « Supprimer ton compte ? » (4.3) |
| Après réussite : rappels annulés, préférences effacées, déconnexion, Connexion | `deleteAccount` (4.2) |
| Échec, réseau compris : rien n'est supprimé, toast d'erreur | `throw` avant tout nettoyage (4.2), `catch` du Profil (4.3) |

**Exemple chiffré.** Le compte jetable a chargé les exemples : 7 abonnements et 5 tags, soit 12 lignes dans les tables, plus 1 ligne dans `auth.users`. Les rappels sont activés : 7 notifications programmées au plus. Le téléphone garde 5 préférences `orbit.…`. Après « Supprimer » : 0 ligne dans les tables pour ce compte, 0 dans `auth.users`, 0 notification programmée, 0 préférence `orbit.…`.

---

## 6. Les tests

### 6.1 `orbit/__tests__/delete-account-test.ts` (nouveau)

3 tests (138 en tout, 10 fichiers). On remplace Supabase, les notifications et le carnet du téléphone par des **doublures** (`jest.mock`) : de fausses versions dont on choisit les réponses. Ça permet de tester sans réseau ni téléphone.

- l'app appelle `delete-account` en `POST`, **sans identifiant** ;
- après une réussite : rappels annulés, toutes les préférences `orbit.…` effacées, mais pas la session (effacée par `signOut`), déconnexion `local`, message pour Connexion ;
- après un échec : l'erreur « Ton compte n'a pas été supprimé… », et rien n'est touché : ni rappels, ni préférences, ni déconnexion.

```ts
jest.mock('@/lib/supabase', () => ({
  supabase: { functions: { invoke: jest.fn() }, auth: { signOut: jest.fn(() => Promise.resolve({ error: null })) } },
}));
```

- `jest.mock('@/lib/supabase', () => …)` : « quand le code importe `@/lib/supabase`, donne-lui plutôt cet objet ».
- `jest.fn()` : une fausse fonction qui note chaque appel. Le test vérifie ensuite `expect(signOut).toHaveBeenCalledWith({ scope: 'local' })` : « a-t-elle été appelée avec ça ? ».
- `invoke.mockResolvedValue({ data: null, error: new Error('…') })` : dans le test d'échec, on fait répondre à la fausse fonction « erreur », comme le ferait le vrai serveur sans réseau.

### 6.2 Le test à deux comptes : `orbit/supabase/tests/delete-account-test.mjs` (nouveau)

Un script qui parle au **vrai** serveur. Il crée deux comptes jetables A et B (adresses `orbit-test-a-<nombre>@exemple.com`), leur ajoute un tag et un abonnement, puis vérifie :

1. sans jeton : refusé (`401`) ;
2. avec un faux jeton : refusé (`401`) ;
3. A appelle la fonction en envoyant l'identifiant de B : réponse `200`, mais c'est **A** qui est supprimé ;
4. B peut toujours se connecter ;
5. l'abonnement de B est toujours là ;
6. A ne peut plus se connecter ;
7. nettoyage : B supprime son propre compte.

Il n'utilise ni ton compte de démo ni la clé secrète : seulement la clé publique de `.env`, comme l'app.

---

## 7. Configuration à faire toi-même

### 7.1 Déployer la fonction dans Supabase

1. Ouvre https://supabase.com/dashboard et clique sur ton projet Orbit.
2. Menu de gauche : **Edge Functions** (icône d'éclair). Tu vois la liste des fonctions, vide pour l'instant.
3. Bouton **Deploy a new function**, puis **Via Editor**. Un éditeur de code s'ouvre, avec un exemple « Hello World » déjà écrit.
4. **Efface tout l'exemple**, puis colle le contenu complet de `orbit/supabase/functions/delete-account/index.ts` (ouvre-le dans VS Code, `Cmd + A`, `Cmd + C`).
5. Le fichier dans l'éditeur doit s'appeler `index.ts`.
6. **Nom de la fonction : `delete-account`**, exactement : minuscules, tiret, sans espace. Le champ du nom est dans l'éditeur, près du bouton de déploiement. **Piège** : l'app appelle ce nom-là. Avec un autre nom, la fonction n'est jamais trouvée (`404`) et l'app affiche toujours « Ton compte n'a pas été supprimé ».
7. Clique sur **Deploy function**, en bas de l'éditeur. Attends 10 à 30 secondes.
8. Tu arrives sur la page de la fonction. Tu dois voir son nom `delete-account` et son adresse, qui finit par `/functions/v1/delete-account`.

**Pièges :**

- **Ne désactive pas la vérification du jeton.** Si tu vois un réglage nommé « Verify JWT » ou « Enforce JWT verification », il doit rester **activé**. C'est la valeur par défaut, et la doc Supabase la recommande pour une fonction appelée depuis l'app. C'est le premier contrôle : sans jeton valide, la demande est refusée avant même la fonction.
- **Aucun secret à ajouter.** La page **Edge Functions > Secrets** affiche déjà des noms comme `SUPABASE_URL` ou `SUPABASE_SECRET_KEYS`. Ce sont les secrets fournis d'office : n'y touche pas. Ne colle **jamais** la clé `sb_secret_…` dans l'app, dans `.env` ou dans le dépôt.
- **Pas d'historique.** Modifier le code dans l'éditeur du site puis cliquer sur **Deploy updates** remplace la fonction, sans retour en arrière possible. La version de référence est celle du dépôt.
- **Pas de SQL à exécuter** pour cette étape : la cascade est déjà dans `schema.sql`.

**Vérifier le déploiement** (dans le Terminal, dossier `orbit`) :

```sh
curl -s -o /dev/null -w "%{http_code}\n" -X POST "$(grep EXPO_PUBLIC_SUPABASE_URL .env | cut -d= -f2)/functions/v1/delete-account"
```

- Cette commande appelle la fonction **sans jeton** et affiche seulement le code de réponse.
- `401` : la fonction est déployée et refuse les inconnus. C'est ce qu'on veut.
- `404` : elle n'est pas trouvée (pas déployée, ou mauvais nom).

### 7.2 Faut-il un nouveau build ?

**Non, un rechargement suffit.** On n'a ajouté aucun module natif et rien changé dans `app.json`. L'app utilise `supabase-js`, `expo-notifications` et `AsyncStorage`, déjà dans ton build de développement. La fonction tourne chez Supabase, pas dans l'app. Lance Metro (`npx expo start` dans `orbit`), ouvre l'app, et tape `r` dans le terminal de Metro si elle ne se recharge pas toute seule.

---

## 8. Vérifier que ça marche

Depuis le dossier `orbit` : `npx tsc --noEmit`, `npx expo lint`, `npm test` (138 tests).

### 8.1 Le test à deux comptes

Une fois la fonction déployée (7.1), dossier `orbit` :

```sh
node --env-file=.env supabase/tests/delete-account-test.mjs
```

- `--env-file=.env` : Node lit l'adresse du projet et la clé publique dans `.env`.
- Tu dois voir 7 lignes commençant par `OK`, puis « Tout est conforme. ». Le script affiche aussi les identifiants des deux comptes : garde-les pour 8.3.

### 8.2 Dans l'app, avec un compte jetable

**Jamais avec ton compte de démo.**

1. Profil > « Se déconnecter » (compte de démo).
2. Connexion > « Crée ton compte ». Prénom `Test`, nom `Suppression`, e-mail `test.suppression@exemple.com`, mot de passe `orbit-test`.
3. Prépare des choses à effacer : sur l'accueil, « Essayer avec des exemples » (7 abonnements, 5 tags). Dans le Profil : Apparence **Sombre**, interrupteur des rappels allumé, Face ID allumé.
4. **Échec sans réseau.** Active le mode avion. Profil > « Supprimer mon compte ». Tu dois voir la fenêtre « Supprimer ton compte ? » et son texte. Touche « Supprimer ». La fenêtre se ferme et le toast dit « Ton compte n'a pas été supprimé. Vérifie ta connexion, puis réessaie. » Coupe le mode avion, tire la liste de l'accueil vers le bas : les 7 abonnements sont là, le thème est toujours Sombre, les interrupteurs toujours allumés.
5. **Annuler.** « Supprimer mon compte », puis « Annuler » : rien ne change.
6. **Réussite.** « Supprimer mon compte » > « Supprimer ». « Supprimer » se grise un instant, puis l'écran Connexion apparaît avec « Ton compte a été supprimé. », en thème Auto.
7. Essaie de te connecter avec `test.suppression@exemple.com` / `orbit-test` : « E-mail ou mot de passe incorrect. »
8. Reconnecte-toi avec ton compte de démo. Ses données sont intactes (elles sont sur le serveur). Les préférences du téléphone sont revenues à zéro : rappels et Face ID éteints, aide au geste de nouveau montrée. C'est attendu : le téléphone est comme après une première installation. Rallume ce que tu veux pour la démo.

### 8.3 Dans Supabase : plus aucune ligne

1. Menu de gauche **Authentication** > **Users**. Cherche `test.suppression@exemple.com` dans la barre de recherche : aucun résultat. Les comptes `orbit-test-a-…` et `orbit-test-b-…` du script non plus.
2. Menu de gauche **SQL Editor** > **New query**. Colle puis clique sur **Run** :

```sql
select 'comptes test' as quoi, count(*) from auth.users
  where email like 'orbit-test-%' or email = 'test.suppression@exemple.com'
union all
select 'tags orphelins', count(*) from public.tags
  where user_id not in (select id from auth.users)
union all
select 'abonnements orphelins', count(*) from public.subscriptions
  where user_id not in (select id from auth.users);
```

- La première ligne compte les comptes de test restants. Les deux suivantes comptent les tags et les abonnements dont le propriétaire n'existe plus (« orphelins »). Ça couvre tous les comptes supprimés, sans avoir à recopier d'identifiant.
- `union all` colle les trois résultats l'un sous l'autre.
- Le SQL Editor travaille avec les droits du propriétaire de la base : il voit **toutes** les lignes, RLS comprise. Si une ligne restait, il la compterait.
- Tu dois voir trois lignes, chacune avec `0`.

### Résultats

| Test | Résultat |
| --- | --- |
| `tsc`, lint, 138 tests | Passent |
| Fonction déployée (`401` sans jeton) | Vérifié le 26 nov. : `401` |
| Test à deux comptes (8.1) | Réussi le 26 nov. : 7 vérifications sur 7 (sans jeton et faux jeton refusés, A visant B supprime A, B se connecte et garde son abonnement, A ne peut plus se connecter) |
| Manipulations dans l'app (8.2), simulateur iPhone 18 Pro, Expo Go | Réussies le 26 nov. : échec sans Wi-Fi (toast, rien supprimé), « Annuler », suppression puis Connexion avec « Ton compte a été supprimé. », thème revenu sur Auto, compte absent de Supabase |
| Manipulations dans l'app (8.2), iPhone 13 et émulateur Android Medium_Phone (API 37), build de développement | Réussies le 27 nov., avec un compte jetable : échec en mode avion (toast, rien supprimé), « Annuler », suppression puis retour sur Connexion avec « Ton compte a été supprimé. », reconnexion impossible, compte de démo intact |
| Plus aucune ligne dans Supabase (8.3) | Vérifié le 26 nov. : 0 compte de test, 0 tag et 0 abonnement orphelins |

---

## 9. Ce qui reste à surveiller

- **Le jeton reste « valide » jusqu'à une heure.** La doc Supabase le dit : supprimer un compte n'annule pas le jeton déjà délivré, qui reste accepté jusqu'à son expiration (une heure par défaut). Mais il ne peut plus être renouvelé, l'app l'oublie tout de suite, et il n'y a plus aucune ligne à lire avec.
- **Réponse perdue.** Si le réseau coupe juste après la suppression côté serveur, mais avant la réponse, l'app affiche « Ton compte n'a pas été supprimé ». Le compte est pourtant effacé. Au prochain renouvellement du jeton, Supabase refusera la session et l'app reviendra sur Connexion. Cas rare, non testé.
- **Fichiers stockés.** La doc dit qu'un compte qui possède des fichiers dans Supabase Storage ne peut pas être supprimé. Orbit n'utilise pas Storage : sans effet aujourd'hui.
- **Le message de Connexion** reste affiché si on passe sur Inscription puis qu'on revient, tant qu'on ne s'est pas connecté.
- **Android** : manipulations 8.2 réussies le 27 nov. Reste à essayer le bouton retour pendant la suppression (la fenêtre ne doit pas se fermer).
- **Animation** de la fenêtre (fondu et zoom) : étape 20, comme les autres fenêtres.
- **Checklist sécurité** (étape 23) : y reporter le choix de l'Edge Function et le test à deux comptes.

---

## 10. Pour l'expliquer à l'oral

« Supprimer un compte demande la clé secrète de Supabase, qui passe au-dessus des règles d'accès. Elle ne doit jamais être dans l'app : n'importe qui pourrait la sortir de l'app et tout effacer. On passe donc par une **Edge Function**, un petit programme qui tourne chez Supabase et qui reçoit la clé secrète d'office. Ni l'app ni le dépôt ne la contiennent.

L'app appelle la fonction avec `supabase.functions.invoke`, qui joint le jeton de session. La plateforme vérifie d'abord la signature du jeton, puis la fonction lit l'identifiant **dans le jeton**, jamais dans la demande, et supprime ce compte-là avec `auth.admin.deleteUser`. Les tags et les abonnements partent en cascade, grâce au `on delete cascade` sur `user_id`.

On l'a vérifié avec deux comptes. Un script crée A et B. A appelle la fonction en envoyant l'identifiant de B : c'est A qui disparaît, B se connecte toujours et garde ses données. Sans jeton ou avec un faux jeton, la réponse est 401.

Côté app, on ne nettoie le téléphone qu'**après** la réponse du serveur. En cas d'échec, même sans réseau, rien n'est supprimé et un toast le dit. En cas de réussite, on annule les rappels, on efface les préférences qui commencent par `orbit.`, on se déconnecte, et le garde de navigation affiche Connexion.

J'ai écarté une fonction SQL qui effacerait directement dans `auth.users` : elle n'est pas documentée par Supabase, elle contourne le service des comptes, et une erreur dans ses droits les donnerait à tout le monde. »

---

## Pour aller plus loin

- Supabase, gérer et supprimer les comptes : https://supabase.com/docs/guides/auth/managing-user-data
- `auth.admin.deleteUser` : https://supabase.com/docs/reference/javascript/auth-admin-deleteuser
- Sécuriser une Edge Function (`withSupabase`) : https://supabase.com/docs/guides/functions/auth
- Vérification du jeton par la plateforme : https://supabase.com/docs/guides/functions/auth-headers
- Secrets fournis d'office : https://supabase.com/docs/guides/functions/secrets
- Créer une fonction depuis le site : https://supabase.com/docs/guides/functions/quickstart-dashboard
- Appeler une fonction depuis l'app : https://supabase.com/docs/reference/javascript/functions-invoke
