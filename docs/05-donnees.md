# Étape 05 — Accès aux données

## En une phrase

On a écrit les fonctions qui permettent à l'app de **lire, ajouter, modifier et supprimer** des tags et des abonnements dans Supabase, plus un hook qui charge tout automatiquement quand un écran s'affiche. Un script a vérifié avec deux comptes que chacun ne voit que ses propres données.

Rien de visible dans l'app pour l'instant. Ces fonctions seront branchées sur l'accueil (F3, étape 06), le formulaire (F2, étape 08), la gestion des tags (F7, étape 10), le détail (F5, étape 11) et les actions (F6, étape 12).

---

## 1. Les notions à connaître

Les termes des docs précédentes ne sont pas répétés : table, ligne, RLS, client Supabase (doc 02) ; `async`/`await`, hook, contexte (docs 01 et 03).

**CRUD**
Les quatre opérations de base sur des données : **C**reate (créer), **R**ead (lire), **U**pdate (modifier), **D**elete (supprimer). Presque toutes les apps se résument à ça. Orbit fait du CRUD sur deux tables.

**Requête**
Une demande envoyée à la base : « donne-moi mes abonnements », « supprime celui-ci ». Avec `supabase-js`, on écrit la requête en JavaScript, et la bibliothèque la transforme en demande à l'API de Supabase.

**Jointure**
Lire en une seule requête des données de **deux** tables liées. Un abonnement contient seulement `tag_id`, l'identifiant de son tag. Pour afficher le nom et la couleur du tag, on demande à la base de « joindre » la ligne correspondante de la table `tags`.

**Exception (`throw`, `try` / `catch`)**
Une façon de signaler qu'une opération a échoué.
- `throw new Error('message')` : « lance » une erreur. La fonction s'arrête immédiatement.
- `try { … } catch (erreur) { … }` : « essaie ce bloc ; si une erreur est lancée, attrape-la et fais ceci ».
- `finally { … }` : un bloc qui s'exécute **dans tous les cas**, après `try` ou après `catch`.

C'est comme un serveur de restaurant : s'il ne peut pas servir le plat (`throw`), il revient voir le client avec une explication, et le client décide quoi faire (`catch`).

**`Promise.all`**
Lancer plusieurs opérations asynchrones **en même temps**, et attendre qu'elles soient toutes terminées. Pour charger les abonnements et les tags, on fait les deux demandes en parallèle plutôt que l'une après l'autre : c'est deux fois plus rapide.

**Focus d'un écran**
Un écran a le « focus » quand c'est lui qui est affiché au premier plan. Quand on ouvre le formulaire par-dessus l'accueil, l'accueil perd le focus. Quand on revient, il le reprend.

---

## 2. Ce que fait la base, ce que fait l'app

| Qui | Ce qu'il fait dans cette étape |
| --- | --- |
| **L'app** (`tags.ts`, `subscriptions.ts`) | Construit les demandes (« crée ce tag », « lis mes abonnements avec leur tag ») et traduit les erreurs en français |
| **`supabase-js`** | Envoie la demande à l'API de Supabase, avec le jeton de la personne connectée (doc 03) |
| **La base** | Vérifie le jeton, applique les règles RLS (doc 02), exécute la demande, renvoie le résultat |

Point important : les fonctions de l'app **ne précisent jamais** « seulement mes données ». Elles demandent « tous les abonnements », et c'est la base qui filtre. C'est pour ça que le script de vérification (section 4) est important : il prouve que ce filtre fonctionne.

---

## 3. Ce qui a été fait

### 3.1 Les tags : `orbit/src/lib/tags.ts`

Quatre fonctions, une par opération CRUD.

#### Lire tous les tags

```ts
export async function fetchTags(): Promise<Tag[]> {
  const { data, error } = await supabase.from('tags').select('*').order('name');
  if (error) throw tagError(error);
  return data;
}
```

- `fetchTags` : *fetch* veut dire « aller chercher ».
- `: Promise<Tag[]>` : la fonction renverra plus tard une liste de tags. `Tag[]` se lit « une liste de `Tag` ». Le type `Tag` vient de `database.ts` (doc 02).
- `supabase.from('tags')` : « dans la table `tags` ».
- `.select('*')` : « lis toutes les colonnes ». L'étoile veut dire « tout ».
- `.order('name')` : « trie par nom », dans l'ordre alphabétique.
- `const { data, error } = await …` : Supabase renvoie toujours deux choses. `data` contient les lignes, `error` contient l'erreur s'il y en a eu une (sinon `null`).
- `if (error) throw tagError(error);` : en cas d'erreur, on lance une erreur avec un message en français.
- `return data;` : sinon, on renvoie les tags.

**Ce que la base reçoit**, traduit en français : « Je suis Maëlle (voici mon jeton). Donne-moi toutes les lignes de `tags`, triées par nom. » RLS ne lui renvoie que ses tags.

#### Créer un tag

```ts
export async function createTag(input: TagInput): Promise<Tag> {
  const { data, error } = await supabase
    .from('tags')
    .insert({ name: input.name.trim(), color: input.color })
    .select()
    .single();
  if (error) throw tagError(error);
  return data;
}
```

- `input: TagInput` : la fonction reçoit un objet avec `name` et `color`. `TagInput` est défini en haut du fichier. La couleur est de type `TagColor`, une des 8 couleurs de `theme.ts` (doc 01) : TypeScript refuse toute autre valeur.
- `.insert({ … })` : « ajoute cette ligne ». On n'envoie que le nom et la couleur. L'`id`, le `user_id` et la date sont remplis par la base grâce aux valeurs par défaut (doc 02).
- `.select()` : par défaut, Supabase ne renvoie pas la ligne créée. `.select()` lui demande de la renvoyer. On en a besoin à l'étape 10 : quand on crée un tag depuis le formulaire, il doit être sélectionné tout de suite, donc il faut connaître son `id`.
- `.single()` : on attend une seule ligne. `data` sera donc un tag, et non une liste d'un seul tag.

#### Modifier et supprimer un tag

```ts
await supabase.from('tags').update({ name: …, color: … }).eq('id', id);
await supabase.from('tags').delete().eq('id', id);
```

- `.update({ … })` : « modifie ces colonnes ».
- `.delete()` : « supprime ».
- `.eq('id', id)` : « seulement la ligne dont l'`id` est égal (*eq* pour *equal*) à celui-ci ». **Indispensable** : sans ce filtre, on demanderait de modifier ou de supprimer *toutes* les lignes, du moins toutes celles que RLS autorise.

Quand un tag est supprimé, ses abonnements passent automatiquement « sans tag ». C'est la base qui s'en charge, grâce à `on delete set null` (doc 02). L'app n'a rien à faire.

#### Traduire les erreurs

```ts
function tagError(error: PostgrestError): Error {
  if (error.code === '23505') return new Error('Un tag porte déjà ce nom.');
  return new Error('Impossible d’enregistrer le tag. Vérifiez votre connexion et réessayez.');
}
```

Quand la base refuse une demande, elle renvoie un **code d'erreur** Postgres. `23505` veut dire « contrainte d'unicité non respectée » : ici, la règle `unique (user_id, name)` de la doc 02, donc un tag du même nom existe déjà. Le cahier des charges demande un nom de tag unique : on affiche donc un message précis. Pour les autres erreurs, souvent un problème de connexion, on affiche un message général.

`PostgrestError` est le type des erreurs renvoyées par Supabase. *PostgREST* est le nom du logiciel qui fournit l'API de Supabase.

### 3.2 Les abonnements : `orbit/src/lib/subscriptions.ts`

Même principe, avec six fonctions :

| Fonction | Rôle | Utilisée à l'étape |
| --- | --- | --- |
| `fetchSubscriptions()` | Lire tous les abonnements, avec leur tag | 06 (accueil) |
| `fetchSubscription(id)` | Lire un abonnement précis | 11 (détail) |
| `createSubscription(input)` | Créer un abonnement | 08 (formulaire) |
| `updateSubscription(id, input)` | Modifier un abonnement | 12 (modifier) |
| `setSubscriptionPaused(id, isPaused)` | Mettre en pause ou reprendre | 12 (pause) |
| `deleteSubscription(id)` | Supprimer un abonnement | 12 (supprimer) |

#### La jointure avec le tag

```ts
const SELECT_WITH_TAG = '*, tag:tags(id, name, color)';
```

Ce texte dit à Supabase quoi renvoyer :

- `*` : toutes les colonnes de l'abonnement ;
- `tags(id, name, color)` : en plus, la ligne de la table `tags` liée par `tag_id`, avec ces trois colonnes ;
- `tag:` devant : range ce tag dans une propriété nommée `tag` (au singulier, puisqu'il y en a un seul).

Supabase sait quel tag joindre grâce à la clé étrangère `tag_id → tags.id` (doc 02). Résultat pour un abonnement :

```json
{
  "id": "3f2a…",
  "name": "Netflix",
  "price": 13.49,
  "tag_id": "9b1c…",
  "tag": { "id": "9b1c…", "name": "Streaming", "color": "#C9372F" },
  …
}
```

Pour un abonnement sans tag, `tag` vaut `null`.

Le type `SubscriptionWithTag` décrit cette forme : un abonnement (`Subscription`) **et** (`&`) une propriété `tag` qui est un tag ou `null`. TypeScript a vérifié que la réponse de Supabase correspond bien à ce type.

#### Lire un seul abonnement

```ts
.eq('id', id).maybeSingle();
```

`.maybeSingle()` : « peut-être une ligne ». Si l'abonnement n'existe pas, par exemple s'il vient d'être supprimé, on obtient `null` au lieu d'une erreur. L'écran Détail pourra alors afficher un message adapté.

#### Pause et reprise

```ts
await supabase.from('subscriptions').update({ is_paused: isPaused }).eq('id', id);
```

On ne modifie que la colonne `is_paused`. La date d'origine ne change pas : à la reprise, la prochaine échéance est recalculée depuis le calendrier d'origine (doc 04), comme le demande le cahier des charges.

#### Ce qu'on envoie à la création

```ts
export type SubscriptionInput = {
  name: string;
  price: number;
  billing_cycle: BillingCycle;
  start_date: string;
  tag_id: string | null;
  website: string | null;
};
```

Exactement les champs du formulaire F2. `user_id`, `is_paused` et les dates techniques sont remplis par la base.

### 3.3 Le hook de chargement : `orbit/src/hooks/use-subscriptions.ts`

Un écran qui affiche des abonnements a besoin de quatre choses : les abonnements, les tags, « est-ce que ça charge ? » et « y a-t-il eu une erreur ? ». Plutôt que de réécrire cette logique dans chaque écran, on la regroupe dans un hook.

Utilisation, à l'étape 06 :

```tsx
const { subscriptions, tags, isLoading, error, refresh } = useSubscriptions();
```

Le code :

```ts
const refresh = useCallback(async () => {
  try {
    const [nextSubscriptions, nextTags] = await Promise.all([fetchSubscriptions(), fetchTags()]);
    setSubscriptions(nextSubscriptions);
    setTags(nextTags);
    setError(null);
  } catch (caught) {
    setError(caught instanceof Error ? caught.message : String(caught));
  } finally {
    setIsLoading(false);
  }
}, []);
```

- `refresh` : la fonction qui recharge tout.
- `useCallback(…, [])` : un hook de React qui garde **la même** fonction d'un affichage à l'autre, au lieu d'en recréer une nouvelle à chaque fois. C'est nécessaire pour `useFocusEffect` (ci-dessous), qui sinon relancerait le chargement en boucle.
- `Promise.all([fetchSubscriptions(), fetchTags()])` : on lance les deux lectures **en même temps**. `await` attend que les deux soient terminées. Le résultat est une liste de deux éléments, qu'on range dans deux variables (déstructuration, doc 01).
- En cas de succès : on range les données et on efface une éventuelle erreur précédente.
- `catch (caught)` : si `fetchSubscriptions` ou `fetchTags` a lancé une erreur, on l'attrape et on range son message. L'écran pourra l'afficher.
- `caught instanceof Error ? caught.message : String(caught)` : on vérifie que c'est bien une erreur avant de lire son message. Sinon, on la transforme en texte.
- `finally` : dans tous les cas, le chargement est terminé.

```ts
useFocusEffect(
  useCallback(() => {
    refresh();
  }, [refresh]),
);
```

`useFocusEffect` vient d'Expo Router : « exécute ce code chaque fois que l'écran reprend le focus ».

**Pourquoi ?** Scénario : tu es sur l'accueil, tu ouvres le formulaire, tu ajoutes Spotify, le formulaire se ferme. L'accueil reprend le focus et recharge la liste : Spotify apparaît. Sans ça, l'accueil afficherait l'ancienne liste.

La doc d'Expo Router demande d'envelopper la fonction dans `useCallback` pour qu'elle ne s'exécute pas trop souvent.

---

## 4. La vérification de sécurité avec deux comptes

### 4.1 Le principe

La condition de fin d'étape de la roadmap : « les données d'un utilisateur se chargent, et un autre utilisateur ne les voit pas ». Pour le prouver, il faut deux comptes, A et B :

1. A crée un tag et un abonnement.
2. On vérifie que A les voit.
3. On vérifie que B ne les voit pas, ne peut pas les modifier, ni les supprimer, ni créer un abonnement au nom de A.

Ce test a été fait par un **script** : un petit programme lancé sur l'ordinateur, en dehors de l'app, qui envoie à Supabase les mêmes demandes que l'app. Il a créé deux comptes de test, `amadoumaelle+orbit-a@gmail.com` et `amadoumaelle+orbit-b@gmail.com`. Gmail ignore ce qui suit le `+` : ce sont des variantes de ton adresse. Aucun e-mail n'a été envoyé, puisque la confirmation est désactivée.

### 4.2 Les résultats (29 octobre 2026)

| Vérification | Résultat |
| --- | --- |
| A crée un tag | Conforme |
| `user_id` rempli automatiquement avec l'identifiant de A | Conforme |
| A ne peut pas créer deux tags du même nom (code 23505) | Conforme |
| Une couleur hors palette est refusée (code 23514 : règle `check` non respectée) | Conforme |
| A crée un abonnement lié au tag, et le tag revient avec la jointure | Conforme |
| Le prix revient comme un nombre (13.49) | Conforme |
| Un prix à 0 est refusé (code 23514) | Conforme |
| A voit son abonnement | Conforme |
| **B ne voit aucun abonnement ni aucun tag de A** | Conforme |
| **B ne peut pas modifier l'abonnement de A** | Conforme |
| **B ne peut pas supprimer l'abonnement de A** | Conforme |
| **B ne peut pas créer un abonnement au nom de A** (code 42501 : accès refusé) | Conforme |
| L'abonnement de A est intact après les tentatives de B | Conforme |
| A met son abonnement en pause | Conforme |
| `updated_at` mis à jour par le déclencheur | Conforme |
| Tag supprimé : l'abonnement est conservé, sans tag | Conforme |
| A supprime son abonnement | Conforme |
| Un visiteur non connecté est refusé (code 42501) | Conforme |

**Pourquoi B ne reçoit pas d'erreur quand il essaie de modifier la ligne de A ?** Pour B, cette ligne **n'existe pas** : RLS la cache complètement. Sa demande « modifie la ligne X » ne trouve aucune ligne, donc ne modifie rien. C'est voulu : B n'apprend même pas que la ligne existe.

### 4.3 À faire : supprimer les comptes de test

Le script ne peut pas supprimer de comptes : il faudrait la clé secrète, qui ne doit jamais sortir du tableau de bord.

1. Supabase > **Authentication** > **Users**.
2. Sur la ligne `amadoumaelle+orbit-a@gmail.com`, clique sur les trois points à droite, puis **Delete user**, et confirme.
3. Pareil pour `amadoumaelle+orbit-b@gmail.com`.

Leurs données ont déjà été supprimées par le script.

---

## 5. Vérifier que ça marche

Depuis le dossier `orbit` :

| Commande | Résultat attendu |
| --- | --- |
| `npx tsc --noEmit` | Aucun message. TypeScript vérifie notamment que les données lues dans Supabase ont la forme `SubscriptionWithTag` |
| `npx expo lint` | Aucun message d'erreur |
| `npm test` | 45 tests réussis (doc 04) |

Dans l'app, rien ne change encore. Le hook sera utilisé à l'étape 06, et c'est là qu'on verra les vrais abonnements s'afficher.

---

## 6. Ce qui reste à surveiller

- **Le hook n'a pas encore tourné dans l'app.** Il compile, et les requêtes qu'il utilise ont été vérifiées par le script, mais son premier vrai usage sera l'accueil (étape 06).
- **Les fonctions de `tags.ts` et `subscriptions.ts` n'ont pas été appelées directement par le script.** Elles importent des éléments propres au téléphone (AsyncStorage), qui ne fonctionnent pas sur l'ordinateur. Le script a envoyé exactement les mêmes requêtes.
- **Comptes de test** : à supprimer (section 4.3).

---

## Pour aller plus loin

- Lire des données : https://supabase.com/docs/reference/javascript/select
- Ajouter : https://supabase.com/docs/reference/javascript/insert
- Modifier : https://supabase.com/docs/reference/javascript/update
- Supprimer : https://supabase.com/docs/reference/javascript/delete
- Trier : https://supabase.com/docs/reference/javascript/order
- Codes d'erreur Postgres (23505, 23514, 42501…) : https://www.postgresql.org/docs/current/errcodes-appendix.html
- `useFocusEffect` : https://docs.expo.dev/router/reference/hooks/
