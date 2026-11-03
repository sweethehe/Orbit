# Étape 02 — Supabase

## En une phrase

On a préparé la base de données en ligne d'Orbit : deux tableaux (les tags et les abonnements), des règles de sécurité pour que chaque utilisateur ne voie que ses propres données, et le fichier qui permet à l'app de communiquer avec cette base.

Cette étape prépare toutes les fonctionnalités F1 à F7 : sans base de données, rien ne peut être enregistré.

---

## 1. Supabase, c'est quoi ?

### 1.1 Le problème à résoudre

Une app comme Orbit doit **se souvenir** de choses : ton compte, tes abonnements, tes tags. Et elle doit s'en souvenir même si tu changes de téléphone ou réinstalles l'app.

On ne peut donc pas tout garder sur le téléphone. Il faut un endroit **en ligne**, toujours allumé, qui stocke les données et les renvoie à l'app quand elle les demande. Cet endroit s'appelle un **backend** (la partie « arrière » d'une app, invisible pour l'utilisateur). Ce que tu vois sur le téléphone s'appelle le **frontend**.

Construire un backend soi-même demande beaucoup de travail :

- louer un serveur (un ordinateur allumé en permanence sur Internet) ;
- installer une base de données ;
- écrire un programme qui reçoit les demandes de l'app et y répond ;
- gérer les comptes : inscription, mots de passe chiffrés, connexion ;
- sécuriser le tout pour qu'un utilisateur ne puisse pas lire les données d'un autre.

### 1.2 Ce que fait Supabase

**Supabase est un backend tout prêt, en ligne.** On crée un projet sur leur site, et on obtient immédiatement :

| Ce que Supabase fournit | Ce que ça veut dire | Utilisé dans Orbit ? |
| --- | --- | --- |
| **Une base de données PostgreSQL** | Des tableaux pour ranger les données, comme un tableur très puissant | Oui : tags et abonnements |
| **Auth** (authentification) | Inscription, connexion, déconnexion, mots de passe chiffrés | Oui : étape 03 |
| **Une API automatique** | Une « porte d'entrée » par laquelle l'app lit et écrit dans la base, sans qu'on écrive de serveur | Oui, via la bibliothèque `supabase-js` |
| **Row Level Security** (RLS) | Des règles de sécurité écrites directement dans la base | Oui : chacun ne voit que ses données |
| Stockage de fichiers, temps réel, fonctions serveur… | Autres services | Non, pas besoin en V1 |

On appelle ce type de service un **BaaS** (*Backend as a Service*, « backend fourni comme un service »). Firebase, de Google, est l'autre service connu de ce type.

### 1.3 Dans quels cas on utilise Supabase

Supabase convient bien quand :

- l'app doit stocker des données **par utilisateur**, avec des comptes ;
- les données sont **structurées** en tableaux, avec des liens entre eux (un abonnement *a* un tag) ;
- on veut avancer vite, sans gérer de serveur ;
- le projet est petit ou moyen. L'offre gratuite suffit largement pour un TP.

On s'en passe quand l'app n'a besoin de rien stocker en ligne (une calculatrice), ou quand une entreprise a déjà son propre backend.

### 1.4 Comment Orbit va utiliser Supabase

```
 Téléphone (app Orbit)                       Internet                Supabase
 ┌─────────────────────┐                                    ┌──────────────────────┐
 │ Écran Accueil       │  « donne-moi mes abonnements »     │ Auth : qui est-ce ?  │
 │        │            │ ─────────────────────────────────► │        │             │
 │ supabase-js         │                                    │ RLS : a-t-il le      │
 │ (src/lib/supabase)  │ ◄───────────────────────────────── │ droit ? → filtre     │
 │                     │  liste des abonnements de CETTE    │        │             │
 └─────────────────────┘  personne uniquement               │ Base : tables tags,  │
                                                            │ subscriptions        │
                                                            └──────────────────────┘
```

1. L'utilisatrice se connecte (étape 03). Supabase Auth lui donne un **jeton** : une sorte de badge numérique qui prouve qui elle est.
2. L'app garde ce badge sur le téléphone, grâce à AsyncStorage (vu dans la doc 00). C'est pour ça qu'on reste connecté entre deux ouvertures.
3. À chaque demande (lire, ajouter, modifier, supprimer), l'app envoie le badge avec la demande.
4. La base vérifie le badge, applique les règles RLS, et ne renvoie que les lignes de cette personne.

**Point important :** l'app ne calcule jamais elle-même « à qui appartient cette ligne ». C'est la base qui fait respecter la règle. Même si l'app avait un bug, ou si quelqu'un modifiait l'app, il ne pourrait pas lire les données d'un autre.

### 1.5 Pourquoi Supabase pour ce projet

- Le cahier des charges l'impose pour ce TP.
- Il couvre exactement nos deux besoins : des comptes (F1) et des données par utilisateur (F2 à F7).
- La base est en **SQL**, un langage standard. Ce que tu apprends ici te servira ailleurs.
- La sécurité se configure en quelques lignes, dans la base elle-même.

### 1.6 Se repérer dans le tableau de bord Supabase

Le **tableau de bord** (*dashboard*) est le site supabase.com une fois connectée. C'est la « salle de contrôle » de ton backend : on y voit les données, les comptes, les réglages. L'app, elle, n'y passe jamais : elle parle directement à la base, via l'API.

Quand tu ouvres ton projet, il y a :

- **en haut** : le nom du projet et le bouton **Connect** ;
- **à gauche** : une colonne d'icônes, le menu principal. Passe la souris dessus pour voir leur nom ;
- **au centre** : le contenu de la page choisie.

Les seules pages dont Orbit a besoin :

| Où cliquer | Ce qu'on y trouve | Quand on s'en sert |
| --- | --- | --- |
| Bouton **Connect** (en haut) | L'adresse du projet (*Project URL*) et des exemples de code | Une fois, pour remplir `.env` (étape 02) |
| **Project Settings** (roue dentée, en bas du menu de gauche) > **API Keys** | La *Publishable key* et la *Secret key* | Une fois, pour remplir `.env` (étape 02) |
| **SQL Editor** (icône `>_`) | Un éditeur de texte pour envoyer des instructions SQL à la base | Pour créer les tables avec `schema.sql` (étape 02), et pour toute modification future de la base |
| **Table Editor** (icône de tableau) | Les tables, affichées comme un tableur. On peut y lire, modifier ou supprimer des lignes à la main | Pour **vérifier** ce que l'app a enregistré, ou corriger une donnée pendant les tests |
| **Authentication** > **Users** | La liste des comptes créés : e-mail, date d'inscription, dernière connexion | Pour vérifier qu'une inscription a fonctionné, ou supprimer un compte de test |
| **Authentication** > **Sign In / Providers** | Les façons de se connecter, et leurs réglages | Pour désactiver **Confirm email** (étape 03) |
| **Authentication** > **Policies** | Les règles RLS de chaque table | Pour vérifier que la sécurité est en place |

Le reste du menu (Storage, Edge Functions, Realtime, Logs, etc.) ne sert pas à Orbit en V1. Tu peux l'ignorer.

**Attention aux panneaux latéraux.** Certaines pages ouvrent un panneau par-dessus la page quand on clique sur un élément. Par exemple, cliquer sur « Email » dans **Sign In / Providers** ouvre les réglages du fournisseur e-mail. Ce panneau a ses propres réglages et son propre bouton **Save**. Les réglages de la page principale, comme **Confirm email**, sont *derrière* le panneau : il faut le fermer avec la croix pour les voir.

---

## 2. Les notions à connaître

**Base de données, table, ligne, colonne**
Une base de données est un ensemble de **tables**. Une table ressemble à une feuille de tableur : chaque **colonne** est une information (nom, prix…), chaque **ligne** est un élément (un abonnement). La table `subscriptions` contiendra donc une ligne par abonnement, de tous les utilisateurs.

**PostgreSQL (ou Postgres)**
Le logiciel de base de données utilisé par Supabase. Il est gratuit, très répandu et fiable.

**SQL**
Le langage pour parler à une base de données : créer des tables, y ranger des lignes, les lire. Ça ressemble à de l'anglais simplifié : `create table` (crée une table), `select` (lis), `insert` (ajoute), `update` (modifie), `delete` (supprime).

**Clé primaire (`primary key`)**
La colonne qui identifie chaque ligne de façon unique, comme un numéro de sécurité sociale. Chez nous, c'est `id`.

**UUID**
Un identifiant très long et aléatoire, par exemple `3f2a9c1e-7b4d-4e8a-9f1c-2d5b6a7e8c90`. On l'utilise plutôt que 1, 2, 3… pour que personne ne puisse deviner l'identifiant d'une autre ligne.

**Clé étrangère (`references`)**
Une colonne qui pointe vers une ligne d'une autre table. Par exemple, `subscriptions.tag_id` contient l'`id` d'un tag. C'est ce qui relie un abonnement à son tag.

**Contrainte (`check`, `unique`, `not null`)**
Une règle que la base fait respecter. Si on essaie d'enregistrer une donnée qui ne la respecte pas, la base refuse. C'est un filet de sécurité en plus des vérifications faites dans l'app.

**API**
Une « porte d'entrée » qui permet à un programme d'en utiliser un autre. Supabase crée automatiquement une API pour nos tables. L'app s'en sert à travers la bibliothèque `supabase-js`.

**Client Supabase**
Dans notre code, un objet unique qui sait comment joindre notre projet Supabase. Toute l'app passe par lui.

**Jeton (token) / session**
Le badge numérique délivré à la connexion. La **session** est la période pendant laquelle ce badge est valable. Le jeton expire au bout d'un moment, et l'app en demande un nouveau automatiquement : c'est le **rafraîchissement**.

**RLS (Row Level Security, sécurité au niveau des lignes)**
Un système de Postgres qui filtre les lignes selon qui fait la demande. On écrit des **politiques** (*policies*) : « tu ne peux lire une ligne que si sa colonne `user_id` est ton identifiant ».

---

## 3. Ce qui a été fait

### 3.1 Le script SQL : `orbit/supabase/schema.sql`

Ce fichier contient toutes les instructions pour créer la base. Il est rangé dans le projet pour garder une trace : si on recrée un jour un projet Supabase, il suffit de le relancer. On l'exécute une seule fois, à la main, dans le tableau de bord Supabase (voir la section 4).

#### La table `tags`

```sql
create table public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  color text not null check (color in ('#C9372F', … , '#5E6072')),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);
```

- `create table public.tags ( … );` : crée une table nommée `tags`. `public` est l'espace où Supabase range les tables de l'app.
- Chaque ligne suivante décrit une colonne : **nom**, **type**, puis **règles**.

| Colonne | Type | Règles, expliquées |
| --- | --- | --- |
| `id` | `uuid` | `primary key` : identifiant unique. `default gen_random_uuid()` : si l'app ne le fournit pas, la base en génère un. |
| `user_id` | `uuid` | `not null` : obligatoire. `default auth.uid()` : rempli automatiquement avec l'identifiant de la personne connectée. `references auth.users (id)` : doit correspondre à un compte existant. `on delete cascade` : si le compte est supprimé, ses tags le sont aussi. |
| `name` | `text` | `check (char_length(name) between 1 and 30)` : entre 1 et 30 caractères. |
| `color` | `text` | `check (color in (…))` : uniquement une des 8 couleurs de la palette. |
| `created_at` | `timestamptz` | Date et heure de création. `default now()` : remplie automatiquement. |

- `unique (user_id, name)` : un même utilisateur ne peut pas avoir deux tags du même nom. Deux utilisateurs différents, eux, peuvent chacun avoir un tag « Streaming ».

Les couleurs sont dans le même ordre que `TagColors` dans `orbit/src/constants/theme.ts` (doc 01). **Si on change la palette un jour, il faut modifier les deux endroits.**

#### La table `subscriptions`

Même principe. Les règles notables :

| Colonne | Règle | Pourquoi |
| --- | --- | --- |
| `name` | 1 à 50 caractères | Règle F2 du cahier des charges |
| `price` | `numeric(10, 2)` et `check (price > 0)` | `numeric(10, 2)` : un nombre exact avec 2 décimales maximum. On évite les nombres « à virgule flottante » qui font des erreurs d'arrondi sur l'argent (0,1 + 0,2 = 0,30000000000000004). |
| `billing_cycle` | `'monthly'` ou `'yearly'` | Mensuel ou annuel uniquement en V1 |
| `start_date` | `date` | La date du premier prélèvement, sans heure. Tout le reste (prochaine échéance, rappel…) sera **calculé** dans l'app à partir de cette date, jamais stocké. |
| `tag_id` | `references public.tags (id) on delete set null` | Si on supprime un tag, ses abonnements passent « sans tag » au lieu d'être supprimés. Règle du cahier des charges. |
| `website` | facultatif (pas de `not null`) | Le domaine, ex. `netflix.com` |
| `is_paused` | `default false` | Un abonnement n'est pas en pause à sa création |
| `updated_at` | mise à jour automatique | Voir le déclencheur ci-dessous |

#### Les index

```sql
create index subscriptions_user_id_idx on public.subscriptions using btree (user_id);
```

Un **index** est comme l'index à la fin d'un livre. Sans lui, pour trouver « les abonnements de Maëlle », Postgres lirait toutes les lignes une par une. Avec lui, il va directement aux bonnes lignes. La documentation Supabase recommande un index sur chaque colonne utilisée par une règle RLS. La table `tags` n'en a pas besoin : sa règle `unique (user_id, name)` en crée déjà un qui commence par `user_id`.

#### Le déclencheur `updated_at`

**Le besoin.** La colonne `updated_at` doit contenir la date de la dernière modification d'un abonnement. On pourrait demander à l'app de la remplir à chaque modification, mais on risque d'oublier. On demande donc à la base de le faire elle-même, automatiquement.

**Les deux morceaux.** Pour ça, on crée deux choses dans la base :

1. Une **fonction** : une petite recette qui dit quoi faire (« écris l'heure actuelle dans `updated_at` »). Comme une fonction dans l'app, sauf qu'elle vit dans la base de données et y est exécutée.
2. Un **déclencheur** (*trigger*) : une règle qui dit *quand* lancer la recette (« juste avant chaque modification d'un abonnement »).

C'est comme une alarme de réveil : la fonction est la sonnerie, le déclencheur est l'heure réglée.

**Exemple.** Tu modifies le prix de Netflix le 3 novembre à 14 h. Juste avant d'enregistrer, la base lance la fonction, qui écrit « 3 novembre, 14 h » dans `updated_at`. L'app n'a rien eu à faire.

Le code :

```sql
create function public.set_updated_at() returns trigger … as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();
```

La fonction, ligne par ligne :

- `create function public.set_updated_at()` : crée une fonction nommée `set_updated_at` (« mettre à jour updated_at »). Les parenthèses vides : elle ne reçoit aucun paramètre.
- `returns trigger` : c'est une fonction spéciale, faite pour être lancée par un déclencheur.
- `language plpgsql` : elle est écrite en PL/pgSQL, le langage de programmation intégré à Postgres.
- `set search_path = ''` : une précaution de sécurité recommandée par Supabase. Elle empêche la fonction d'utiliser par erreur un objet du même nom créé ailleurs.
- `as $$ … $$` : les `$$` encadrent le corps de la fonction, comme des guillemets.
- `begin … end;` : le début et la fin des instructions.
- `new.updated_at = now();` : `new` est la ligne telle qu'elle **va être** enregistrée. On remplace sa colonne `updated_at` par l'heure actuelle (`now()`).
- `return new;` : on renvoie la ligne modifiée, et c'est elle qui sera enregistrée.

Le déclencheur, ligne par ligne :

- `create trigger subscriptions_set_updated_at` : crée un déclencheur, avec un nom qui dit ce qu'il fait.
- `before update on public.subscriptions` : il se déclenche **avant** chaque **modification** de la table `subscriptions`. Pas lors d'un ajout ni d'une suppression.
- `for each row` : pour chaque ligne modifiée. Si on en modifie trois d'un coup, il se déclenche trois fois.
- `execute function public.set_updated_at()` : il lance notre fonction.

Pour le voir dans le tableau de bord : **Database** > **Triggers** (déclencheurs), ou **Database** > **Functions** (fonctions).

#### La sécurité (RLS)

**Le besoin.** Toutes les données de tous les utilisateurs sont dans les **mêmes** tables. La table `subscriptions` contient les abonnements de Maëlle, de Léa, de Tom… Sans protection, n'importe qui avec la clé publique pourrait demander « donne-moi toute la table ».

**La solution.** On demande à la base de filtrer elle-même : à chaque demande, elle regarde qui la fait et ne renvoie que ses lignes. C'est comme un casier à la piscine : tous les casiers sont dans la même salle, mais ta clé n'ouvre que le tien.

**Exemple.**

| id | user_id | name |
| --- | --- | --- |
| a1 | Maëlle | Netflix |
| a2 | Léa | Spotify |
| a3 | Maëlle | iCloud+ |

Maëlle connectée demande « tous les abonnements » : la base lui renvoie seulement `a1` et `a3`. Léa fait la même demande : elle reçoit seulement `a2`. Personne d'autre n'a de code à écrire pour ça.

Le code :

```sql
alter table public.tags enable row level security;
```
On active RLS. **Dès cet instant, plus personne ne peut rien lire ni écrire**, tant qu'aucune politique ne l'autorise. On part de « tout est fermé » et on ouvre seulement ce qui est nécessaire.

```sql
revoke all on table public.tags, public.subscriptions from anon, authenticated;
grant select, insert, update, delete on table public.tags, public.subscriptions to authenticated;
```
Supabase connaît deux types de visiteurs : `anon` (pas connecté) et `authenticated` (connecté). On retire tous les droits aux deux, puis on redonne seulement les quatre opérations aux personnes connectées. Un visiteur non connecté ne peut donc rien faire du tout.

```sql
create policy "Lire ses tags" on public.tags
for select to authenticated
using ((select auth.uid()) = user_id);
```
- `create policy "Lire ses tags"` : crée une règle nommée « Lire ses tags ».
- `for select` : elle concerne la lecture.
- `to authenticated` : elle concerne les personnes connectées.
- `using ( … )` : la condition. Une ligne n'est visible que si l'identifiant de la personne connectée (`auth.uid()`) est égal au `user_id` de la ligne.
- `(select auth.uid())`, entre parenthèses avec `select` : une astuce de la doc Supabase. Postgres calcule l'identifiant une seule fois pour toute la demande, au lieu d'une fois par ligne. C'est plus rapide.

Il y a une règle par opération et par table, soit 8 règles :

| Opération | Mot-clé | Condition |
| --- | --- | --- |
| Lire | `using` | La ligne m'appartient |
| Ajouter | `with check` | La nouvelle ligne m'appartient |
| Modifier | `using` + `with check` | La ligne m'appartient avant **et** après la modification. On ne peut donc pas « donner » son abonnement à quelqu'un d'autre. |
| Supprimer | `using` | La ligne m'appartient |

`using` vérifie les lignes **existantes**. `with check` vérifie les lignes **qu'on veut écrire**.

#### Récapitulatif : qui fait quoi

| Tâche | Qui s'en charge | Où |
| --- | --- | --- |
| Créer un identifiant unique pour chaque ligne | La base (`default gen_random_uuid()`) | `schema.sql` |
| Remplir `user_id` avec la personne connectée | La base (`default auth.uid()`) | `schema.sql` |
| Refuser un prix négatif, un nom trop long, une couleur inconnue | La base (`check`) **et** l'app (messages d'erreur clairs) | `schema.sql` + étape 04 |
| Mettre à jour `updated_at` | La base (déclencheur) | `schema.sql` |
| Ne montrer à chacun que ses données | La base (RLS) | `schema.sql` |
| Calculer la prochaine échéance, le total, le tri | L'app | étape 04 |
| Afficher les écrans, réagir aux appuis | L'app | étapes 06 et suivantes |

Règle générale : **ce qui concerne la sécurité et la cohérence des données est fait par la base**, parce qu'on ne peut pas faire confiance à une app installée sur un téléphone. **Ce qui concerne l'affichage est fait par l'app.**

### 3.2 Le client Supabase : `orbit/src/lib/supabase.ts`

C'est le fichier qui relie l'app au projet Supabase. Tous les écrans l'utiliseront.

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';
```
On importe trois outils : le stockage du téléphone, la fonction qui crée le client Supabase, et `AppState`, qui indique si l'app est au premier plan ou en arrière-plan.

```ts
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
```
On lit les deux valeurs du fichier `.env` (doc 00, section 2.5). `process.env` est l'endroit où Expo place les variables d'environnement.

```ts
if (!supabaseUrl || !supabaseKey) {
  throw new Error('… doivent être définis dans orbit/.env');
}
```
Si l'une des deux valeurs manque, on arrête tout avec un message clair. `throw new Error(…)` déclenche une erreur. Sans cette vérification, l'app planterait plus tard avec un message incompréhensible.

```ts
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```
On crée le client et on l'exporte sous le nom `supabase`. Les réglages :

| Réglage | Signification |
| --- | --- |
| `storage: AsyncStorage` | Où ranger le badge de connexion sur le téléphone |
| `autoRefreshToken: true` | Renouveler le badge automatiquement avant qu'il expire |
| `persistSession: true` | Garder la session après fermeture de l'app (F1 : « rester connecté ») |
| `detectSessionInUrl: false` | Utile seulement sur un site web. Une app mobile n'a pas d'adresse dans laquelle lire une session. |

```ts
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
```
`addEventListener` veut dire « préviens-moi quand quelque chose change ». Ici, quand l'app passe au premier plan (`'active'`), on relance le renouvellement automatique du badge. Quand elle passe en arrière-plan, on le met en pause. La doc Supabase le recommande pour les apps mobiles : sinon, le renouvellement tourne pour rien et use la batterie.

`===` veut dire « est strictement égal à ». En JavaScript, on utilise `===` plutôt que `==`, qui fait des conversions surprenantes.

**Pourquoi AsyncStorage et pas `expo-sqlite` ?** La doc Expo propose `expo-sqlite`, la doc Supabase propose AsyncStorage. Les deux fonctionnent. On garde AsyncStorage, qui est le choix du cahier des charges et qui est déjà installé.

**Pas de « polyfill d'URL ».** Certains exemples Supabase importent `react-native-url-polyfill`. La doc Expo précise que ce n'est pas nécessaire dans un projet Expo. On ne l'ajoute donc pas.

### 3.3 Les types des tables : `orbit/src/types/database.ts`

TypeScript (doc 00) a besoin de connaître la forme des données pour nous aider. Ce fichier décrit nos deux tables : leurs colonnes et le type de chacune.

```ts
subscriptions: {
  Row: {
    id: string;
    price: number;
    billing_cycle: BillingCycle;
    tag_id: string | null;
    …
  };
  Insert: { … };
  Update: { … };
```

- `Row` (ligne) : la forme d'une ligne **lue** dans la base. Toutes les colonnes sont présentes.
- `Insert` (ajout) : ce qu'on envoie pour **créer** une ligne. Un `?` après le nom (`id?: string`) veut dire « facultatif » : la base le remplit elle-même grâce aux valeurs par défaut.
- `Update` (modification) : ce qu'on envoie pour **modifier**. Tout est facultatif, puisqu'on ne change que certaines colonnes.
- `string | null` : la barre `|` veut dire « ou ». `tag_id` est soit un texte, soit `null` (« vide », pas de tag).
- `BillingCycle` est défini comme `'monthly' | 'yearly'` : seules ces deux valeurs sont acceptées.

En bas du fichier, deux raccourcis : `Tag` et `Subscription`, la forme d'un tag et d'un abonnement. On s'en servira partout dans l'app.

Dans `supabase.ts`, on écrit `createClient<Database>(…)`. Les chevrons `< >` passent ce type au client. Désormais, si on écrit `supabase.from('subscription')` (sans « s ») ou qu'on envoie `billing_cycle: 'weekly'`, l'éditeur le souligne en rouge **avant même de lancer l'app**.

**Pourquoi écrit à la main ?** Supabase peut générer ce fichier automatiquement avec son outil en ligne de commande, mais il faut d'abord créer un jeton d'accès personnel et se connecter avec. Pour deux tables, on l'a écrit à la main en suivant exactement le format généré. **Règle : si on modifie `schema.sql`, il faut modifier ce fichier aussi.**

### 3.4 Les clés : laquelle va où

Dans **Project Settings > API Keys**, Supabase affiche deux types de clés :

| Clé | Commence par | Peut aller dans l'app ? | Pourquoi |
| --- | --- | --- | --- |
| **Publishable key** | `sb_publishable_` | **Oui** | Elle identifie seulement le projet. Elle ne donne aucun droit à elle seule : ce sont les règles RLS qui décident. |
| **Secret key** | `sb_secret_` | **Jamais** | Elle contourne toutes les règles RLS et donne accès à toutes les données. Réservée aux serveurs. |

Les anciennes clés `anon` (équivalente à la publishable) et `service_role` (équivalente à la secret) existent encore. Supabase prévoit de les retirer fin 2026. On utilise donc les nouvelles.

Une app installée peut être décortiquée : tout ce qu'elle contient doit être considéré comme public. C'est pourquoi la publishable key peut y être, et c'est aussi pourquoi **RLS est indispensable**.

---

## 4. Configuration à faire toi-même

### 4.0 Créer le projet (si ce n'est pas déjà fait)

1. Va sur supabase.com et connecte-toi (avec GitHub ou un e-mail).
2. Clique sur **New project**.
3. Choisis une organisation (celle créée par défaut à ton nom convient), donne un nom au projet (« Orbit »), choisis un mot de passe pour la base et une région proche (Europe).
4. Garde le mot de passe de la base quelque part : il n'est pas utilisé par l'app, mais Supabase peut le redemander.
5. Clique sur **Create new project** et attends une à deux minutes, le temps que le projet soit prêt.

### 4.1 Remplir `orbit/.env`

1. Dans Supabase, ouvre ton projet.
2. Clique sur le bouton **Connect**, en haut de la page. Une fenêtre s'ouvre, avec des exemples de code selon le framework choisi. Copie le **Project URL** (`https://xxxxxxxx.supabase.co`). Les lettres au début sont l'identifiant de ton projet ; on le retrouve aussi dans l'adresse du navigateur (`supabase.com/dashboard/project/xxxxxxxx/…`).
3. Va dans **Project Settings** (roue dentée en bas du menu de gauche), puis **API Keys**. Copie la **Publishable key** (`sb_publishable_…`), avec le bouton copier à côté.
4. Dans VS Code, ouvre `orbit/.env` et colle les valeurs juste après le `=`, sans espaces ni guillemets :

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
   ```

5. Enregistre avec `Cmd + S`.

### 4.2 Créer les tables

1. Dans le menu de gauche de Supabase, clique sur **SQL Editor**.
2. Crée une nouvelle requête (bouton **+** ou **New query**).
3. Dans VS Code, ouvre `orbit/supabase/schema.sql`, sélectionne tout (`Cmd + A`) et copie (`Cmd + C`).
4. Colle dans l'éditeur Supabase et clique sur **Run**.
   Pour retrouver ce script plus tard, renomme la requête : dans la liste à gauche de l'éditeur, trois points à côté de la requête > **Rename**, et nomme-la **« Orbit – Schéma V1 (tables et sécurité) »**.
5. Le message attendu est **Success. No rows returned**. Comme le script crée des tables sans rien y lire, « aucune ligne renvoyée » est normal.

Si tu le relances une deuxième fois, tu auras une erreur `relation "tags" already exists` : les tables existent déjà, ce n'est pas grave.

### 4.3 Vérifier dans le tableau de bord

1. Menu de gauche : **Table Editor**. La liste des tables apparaît dans une deuxième colonne. Tu dois voir `tags` et `subscriptions`. En cliquant dessus, on voit leurs colonnes, sans aucune ligne pour l'instant.
2. Menu **Authentication > Policies** : chaque table apparaît avec la mention RLS activé et ses 4 règles (« Lire ses tags », « Créer ses tags »…).
3. Menu **Database > Triggers** : le déclencheur `subscriptions_set_updated_at` apparaît.

---

## 5. Vérifier que ça marche

### 5.1 Les tables existent et sont protégées

Claude a interrogé la base **sans être connecté**, avec l'URL et la clé du `.env` :

| Demande | Réponse de Supabase | Ce que ça prouve |
| --- | --- | --- |
| Lire `tags` | `permission denied for table tags` | La table existe, et un visiteur non connecté est refusé |
| Lire `subscriptions` | `permission denied for table subscriptions` | Idem |
| Lire `table_inexistante` | `Could not find the table` | La réponse est différente pour une table qui n'existe pas : les deux premières existent donc bien |

L'URL et la clé sont aussi au bon format : l'adresse se termine par `.supabase.co`, et la clé commence par `sb_publishable_`.

Tu peux refaire ce test toi-même dans le terminal, depuis le dossier `orbit` :

```bash
source .env
curl "$EXPO_PUBLIC_SUPABASE_URL/rest/v1/tags?select=id" -H "apikey: $EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
```

- `source .env` charge les variables du fichier dans le terminal.
- `curl` envoie une demande à une adresse Internet et affiche la réponse.
- `-H "apikey: …"` ajoute la clé à la demande, comme le fait `supabase-js`.

Résultat attendu : un message contenant `permission denied`. **C'est le bon résultat**, puisque tu n'es pas connectée.

### 5.2 Le code

Depuis le dossier `orbit` :

| Commande | Résultat attendu |
| --- | --- |
| `npx tsc --noEmit` | Aucun message |
| `npx expo lint` | Aucun message d'erreur |

### 5.3 Ce qui sera vérifié plus tard

- **Une personne connectée voit bien ses propres lignes :** à l'étape 03, à la première inscription.
- **Deux comptes ne voient pas les données l'un de l'autre :** aux étapes 05 et 13.

---

## 6. Ce qui reste à surveiller

- **Liens entre utilisateurs.** La base vérifie que `tag_id` correspond à un tag existant, mais pas que ce tag appartient à la même personne. En pratique, l'app ne propose que les tags de l'utilisatrice, et les identifiants sont impossibles à deviner. Le risque est donc théorique pour la V1.
- **Le script n'est pas rejouable.** Il est fait pour une base vide. Les modifications futures se feront par de petits scripts séparés.

---

## Pour aller plus loin

- Clés d'API Supabase : https://supabase.com/docs/guides/api/api-keys
- Row Level Security : https://supabase.com/docs/guides/database/postgres/row-level-security
- Créer le client JavaScript : https://supabase.com/docs/reference/javascript/initializing
- Rafraîchissement automatique en React Native : https://supabase.com/docs/reference/javascript/auth-startautorefresh
- Supabase avec Expo : https://docs.expo.dev/guides/using-supabase/
- Tutoriel Supabase + Expo : https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native
