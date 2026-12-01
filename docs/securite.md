# Checklist sécurité d'Orbit

## En une phrase

Cette checklist reprend, point par point, la notion « Sécurité de l'application mobile » du cours (fiche 110, `notions/qualite-securite.md`). Pour chaque point, elle dit ce que fait Orbit, dans quel fichier, et comment on l'a vérifié.

Vérifications refaites le 1er décembre 2026, sur le dépôt et sur le code de l'app compilée.

---

## 1. La règle de départ

Sur le web, le code du serveur reste chez soi. Une app mobile, elle, est **distribuée** : chaque personne qui l'installe en reçoit une copie complète. Un APK est une archive qu'on peut ouvrir, et le code JavaScript compilé (le « bytecode Hermes ») n'est pas chiffré : ses textes se lisent avec la commande `strings`.

D'où la règle du cours : **tout ce qui est dans l'app est public. La sécurité se joue sur le serveur.**

Analogie : l'app est une clé de hall d'immeuble distribuée à tous les habitants. N'importe qui peut la copier. Ce qui protège chaque appartement, c'est la serrure de sa porte, pas le secret de la clé du hall. Chez Orbit, la clé du hall est la clé publique de Supabase ; les serrures sont les règles RLS.

---

## 2. Le tableau récapitulatif

| Point du cours | Ce que fait Orbit | Où | Preuve | État |
| --- | --- | --- | --- | --- |
| Clés dans `.env`, jamais dans le dépôt | adresse et clé publique dans `orbit/.env`, ignoré par git ; modèle vide `orbit/.env.example` | `orbit/.gitignore`, `src/lib/supabase.ts` | recherche dans tout l'historique (partie 3.3) | Fait |
| Clé publique dans l'app, clé secrète sur le serveur | l'app n'a que `sb_publishable_…` ; la clé secrète n'existe que dans l'Edge Function | `src/lib/supabase.ts`, `supabase/functions/delete-account/` | bundle examiné (partie 9) | Fait |
| Le serveur décide (RLS) | RLS sur les deux tables, une règle par opération, `user_id = auth.uid()` | `supabase/schema.sql` | test à deux comptes, 22 vérifications (partie 5) | Fait |
| Une action sensible passe par une fonction serveur | suppression du compte dans l'Edge Function `delete-account` | `supabase/functions/delete-account/index.ts` | test à deux comptes, 7 vérifications (partie 6) | Fait |
| Valider chaque entrée externe | validation dans l'app **et** contraintes dans la base ; paramètre du lien profond sans effet hors de ses lignes | `src/lib/validation.ts`, `supabase/schema.sql`, `migration-01.sql` | `validation-test.ts` ; prix à 0 et lien `http://` refusés par la base (partie 7) | Fait |
| Jeton de session dans SecureStore | session dans **AsyncStorage** | `src/lib/supabase.ts` | — | Amélioration identifiée (partie 12) |
| Pas de secret dans le bundle livré | commande du cours lancée sur le bundle Android | — | partie 9 | Fait |
| Logs coupés en production | aucun `console.log` dans `src/` | — | recherche dans `src/` (partie 10) | Fait |
| HTTPS partout | Supabase en `https://` ; lien « Gérer ou résilier » refusé s'il n'est pas en `https://`, dans l'app et dans la base | `validation.ts`, `migration-01.sql` | partie 10 | Fait |
| Dépendances surveillées | `package-lock.json` commité, `expo-doctor` 20/20, `npm audit` lu | `orbit/package-lock.json` | partie 10 | Fait, avec réserves |
| Permissions au strict nécessaire | biométrie et notifications seulement, demandées après une explication ; pas de push serveur | `app.json`, `permission-sheet.tsx` | partie 10 | Fait |
| Déconnexion qui vide ce qui est sensible ; suppression du compte dans l'app | déconnexion : session, verrouillage, rappels effacés ; suppression : compte, données, toutes les préférences | `src/lib/auth.ts`, `use-reminders.tsx` | `delete-account-test.ts` (Jest) | Fait |
| Verrouillage de l'app | Face ID ou empreinte, au lancement et après 30 s en arrière-plan | `src/hooks/use-lock.tsx`, `src/lib/lock.ts` | `lock-test.ts`, essais sur iPhone 13 et Android | Fait (partie 8) |
| Installation sur iPhone | compte Apple gratuit : autorisation de 7 jours | — | étape 22 de la roadmap | Limite assumée (partie 12) |

---

## 3. Les clés et le fichier `.env`

### 3.1 Ce que fait Orbit

Le fichier `orbit/.env` contient deux lignes : l'adresse du projet Supabase et sa **clé publique**. Il est sur le Mac, jamais dans le dépôt.

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

C'est le contenu de `orbit/.env.example`, le **modèle vide** qui, lui, est dans le dépôt. Une personne qui récupère le projet le copie en `.env` et le remplit avec les clés de son propre projet.

`orbit/.gitignore` contient la ligne `.env` : git ne propose jamais ce fichier dans un commit.

Le client Supabase lit ces deux valeurs, et refuse de démarrer si elles manquent :

```ts
// orbit/src/lib/supabase.ts
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('EXPO_PUBLIC_SUPABASE_URL et EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY doivent être définis dans orbit/.env');
}
```

### 3.2 Le piège du préfixe `EXPO_PUBLIC_`

Le cours insiste : **une variable `EXPO_PUBLIC_` n'est pas un secret**. Au moment du build, Expo remplace chaque `process.env.EXPO_PUBLIC_…` par sa valeur, recopiée en clair dans le code de l'app. Le `.env` sert à ne pas mettre les clés **dans le dépôt** ; il ne les cache pas **dans l'app**.

C'est pour ça qu'on n'y met que des valeurs publiques par nature : l'adresse du projet et la clé publique.

### 3.3 Vérification de tout l'historique git (1er déc.)

Un fichier supprimé du dépôt reste dans les anciens commits. On a donc cherché dans les **30 commits**, pas seulement dans l'état actuel.

| Recherche | Commande (depuis `Orbit/`) | Résultat |
| --- | --- | --- |
| Un `.env` a-t-il été commité ? | `git log --all --name-only --format= \| sort -u \| grep -iE '(^\|/)\.env'` | seulement `orbit/.env.example` (le modèle vide) |
| Une clé secrète ? | `git grep -nE 'sb_secret_[A-Za-z0-9_-]+\|eyJhbGciOi' $(git rev-list --all)` | aucune |
| Une clé publique réelle ? | `git grep -nE 'sb_publishable_[A-Za-z0-9_-]{8,}' $(git rev-list --all)` | seulement l'exemple `sb_publishable_xxxxxxxx` d'une note de l'étape 02 |
| L'adresse d'un projet Supabase ? | `git grep -nE '[a-z0-9]{15,}\.supabase\.co' $(git rev-list --all)` | aucune |
| Une adresse e-mail réelle ? | `git grep -ohE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' $(git rev-list --all)` | voir ci-dessous |

`git rev-list --all` donne la liste de tous les commits ; `git grep … <commits>` cherche dans chacun d'eux.

**Adresses e-mail trouvées** :

- `ton.email@exemple.com`, `test.suppression@exemple.com`, `maelle@exemple.fr`, `nom@domaine.ext` : des exemples, sans risque. Le domaine `exemple.com` n'envoie à personne.
- Deux variantes de l'adresse Gmail personnelle (comptes de test de l'étape 05), dans les notes de cette étape : **remplacées le 1er déc.** par `ton.email+orbit-a@gmail.com` et `ton.email+orbit-b@gmail.com`, puis ces notes ont été retirées du dépôt (elles restent sur le Mac). Les adresses restent dans les commits passés.
- Une autre adresse personnelle, dans `orbit/supabase/seed-demo.sql` du **premier commit** (3 nov.), retirée dès le commit suivant. Elle reste dans ce commit.
- L'adresse de l'autrice de chaque commit (`git log --format='%ae'`) : c'est la signature normale d'un commit, visible de toute personne qui a accès au dépôt.

Le dépôt GitHub est **privé** et n'a aucune copie (fork). Ces adresses ne donnent aucun accès à l'app ni aux données : ce ne sont pas des secrets, seulement des informations personnelles. La décision de réécrire ou non l'historique est notée dans la partie 12.

---

## 4. Clé publique contre clé secrète

Supabase donne deux sortes de clés (**Project Settings > API Keys**) :

| Clé | Commence par | Dans l'app ? | Ce qu'elle permet |
| --- | --- | --- | --- |
| Publishable key | `sb_publishable_` | **Oui** | Identifier le projet. À elle seule, elle ne donne aucun droit : la RLS décide de chaque ligne. |
| Secret key | `sb_secret_` | **Jamais** | Tout, en passant au-dessus de la RLS. Réservée aux serveurs. |

Analogie : la clé publique est l'adresse d'une banque. La connaître ne permet pas d'ouvrir les coffres. La clé secrète est le passe-partout du directeur : elle ne sort jamais de la banque.

**Où est la clé secrète d'Orbit ?** Nulle part dans le projet. Supabase la fournit d'office à l'Edge Function, sur ses serveurs (page **Edge Functions > Secrets**, ligne `SUPABASE_SECRET_KEYS`, qu'on ne touche pas). Ni l'app, ni le `.env`, ni le dépôt ne la contiennent.

Le cours rappelle l'ordre à suivre si une clé secrète fuyait : la **révoquer** chez Supabase, en créer une nouvelle, la placer côté serveur, et seulement ensuite nettoyer le code. La supprimer du code ne suffit pas : elle reste dans l'historique git et dans chaque app déjà installée. La partie 3.3 montre que ce cas ne s'est pas produit.

---

## 5. La RLS et le test à deux comptes

### 5.1 Ce que fait la base

Toutes les personnes inscrites partagent les deux mêmes tables, `tags` et `subscriptions`. La **RLS** (Row Level Security, sécurité ligne par ligne) fait que chacune ne voit que ses lignes. Analogie : un casier de vestiaire au nom de chaque personne ; la base n'ouvre que les casiers à ton nom.

```sql
-- orbit/supabase/schema.sql
alter table public.tags enable row level security;
alter table public.subscriptions enable row level security;

create policy "Lire ses abonnements" on public.subscriptions
for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Créer ses abonnements" on public.subscriptions
for insert to authenticated
with check ((select auth.uid()) = user_id);
```

- `enable row level security` : la table est fermée à tout le monde par défaut. Seules les règles (`policy`) ouvrent des accès.
- `to authenticated` : la règle ne vaut que pour une personne connectée. Un visiteur sans session n'a accès à rien.
- `using (…)` : quelles lignes existantes on peut lire, modifier ou supprimer. `auth.uid()` est l'identifiant lu dans le jeton de session, donc impossible à falsifier depuis l'app.
- `with check (…)` : ce qu'on a le droit d'écrire. On ne peut pas créer une ligne au nom de quelqu'un d'autre.

Il y a une règle pour lire, créer, modifier et supprimer, sur chacune des deux tables : **huit règles**.

En plus, `user_id … default auth.uid()` remplit la colonne tout seul, et `on delete cascade` efface les lignes d'une personne quand son compte est supprimé.

**Ce que fait l'app** : rien de particulier. `fetchSubscriptions()` demande « tous les abonnements » ; la base ne renvoie que les tiens. Cacher un bouton dans l'app ne protégerait rien : une requête envoyée à la main (avec `curl`) passerait par les mêmes règles.

### 5.2 La preuve : le test à deux comptes

Un script a joué le rôle de deux personnes, A et B, en envoyant à Supabase les mêmes requêtes que l'app, avec la clé publique.

| Date | Vérifications | Résultat | Doc |
| --- | --- | --- | --- |
| 29 oct. 2026 | 18 : A crée un tag et un abonnement ; **B ne les voit pas, ne peut ni les modifier, ni les supprimer, ni créer un abonnement au nom de A** (code `42501`) ; un visiteur non connecté est refusé ; l'abonnement de A est intact après les tentatives de B | 18 conformes | étape 05 |
| 3 nov. 2026 | les 18, plus 4 sur les nouvelles colonnes (couleur hors palette refusée, lien `http://` refusé…) | 22 conformes | étape 08b |

Pourquoi B ne reçoit-il pas d'erreur quand il essaie de modifier la ligne de A ? Pour B, cette ligne **n'existe pas**. Sa demande ne trouve aucune ligne et ne change rien. B n'apprend même pas que la ligne existe.

---

## 6. L'Edge Function de suppression du compte

### 6.1 Pourquoi une fonction serveur

Supprimer un compte demande la clé secrète (`auth.admin.deleteUser`). Elle ne peut pas être dans l'app. On passe donc par une **Edge Function** : un petit programme qui tourne chez Supabase, qui reçoit la clé secrète, et que l'app appelle par son nom. Analogie : un guichet. L'employé derrière garde le passe-partout, et vérifie ta carte (le jeton de session) avant d'agir.

```ts
// orbit/supabase/functions/delete-account/index.ts
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return Response.json({ error: 'method_not_allowed' }, { status: 405 });
    if (!ctx.userClaims) return Response.json({ error: 'unauthorized' }, { status: 401 });

    // L'identifiant vient du jeton vérifié, jamais du corps de la requête : on ne peut viser que soi-même.
    // supabaseAdmin utilise la clé secrète, fournie d'office à la fonction par Supabase.
    // Les tags et les abonnements partent avec le compte (on delete cascade, schema.sql).
    const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(ctx.userClaims.id);
```

- `withSupabase({ auth: 'user' }, …)` : avant de lancer le code, vérifie que la requête porte un jeton de session valide et signé. Sinon : `401`.
- `ctx.userClaims.id` : l'identifiant **lu dans le jeton**. La fonction ignore tout ce que l'app pourrait envoyer d'autre. Personne ne peut supprimer le compte d'un autre.
- Côté Supabase, la vérification du jeton (« Verify JWT ») reste activée : c'est un premier contrôle, avant même la fonction.

Côté app, `deleteAccount()` (`src/lib/auth.ts`) appelle la fonction **sans envoyer d'identifiant** :

```ts
const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
if (error) throw new Error(DELETE_ACCOUNT_ERROR);
```

Si l'appel échoue (pas de réseau, serveur), l'app s'arrête là : rien n'est effacé sur le téléphone. Après une réussite, elle annule les rappels, efface toutes les préférences `orbit.…` et oublie la session.

### 6.2 La preuve

| Test | Ce qu'il vérifie | Résultat |
| --- | --- | --- |
| `supabase/tests/delete-account-test.mjs`, contre le vrai serveur, avec deux comptes jetables | 1. sans jeton : `401` ; 2. faux jeton : `401` ; 3. **A appelle la fonction en envoyant l'identifiant de B : c'est A qui est supprimé** ; 4. B se connecte toujours ; 5. l'abonnement de B est intact ; 6. A ne peut plus se connecter ; 7. nettoyage | 7 sur 7 le 26 nov. et le 1er déc. 2026 |
| `__tests__/delete-account-test.ts` (Jest) | l'app appelle en `POST` sans identifiant ; après un échec, rien n'est effacé | passe |
| Requête dans le SQL Editor | plus aucun tag ni abonnement dont le propriétaire n'existe plus | 0, 0 et 0 le 26 nov. |
| Dans l'app, iPhone 13 et émulateur Android | échec en mode avion (rien supprimé), « Annuler », suppression puis reconnexion impossible | conforme le 27 nov. |

Commande : `node --env-file=.env supabase/tests/delete-account-test.mjs` depuis `orbit/`. Le script n'utilise que la clé publique, comme l'app.

---

## 7. La validation, dans l'app et dans la base

Le cours demande de valider chaque entrée externe. Orbit le fait **deux fois** : l'app pour aider la personne (message clair sous le champ, sans attendre le serveur), la base pour garantir (même une requête envoyée à la main est refusée).

| Donnée | Dans l'app (`src/lib/validation.ts`) | Dans la base |
| --- | --- | --- |
| Nom d'un abonnement | 1 à 50 caractères, sinon « 50 caractères maximum. » | `check (char_length(name) between 1 and 50)` |
| Prix | nombre > 0, « 9,99 » accepté, sinon « Indique un montant, par ex. 9,99. » | `numeric(10, 2) … check (price > 0)` |
| Fréquence | choix entre deux boutons | `check (billing_cycle in ('monthly', 'yearly'))` |
| Lien « Gérer ou résilier » | doit commencer par `https://`, sinon « L'adresse doit commencer par https:// » | `check (manage_url is null or manage_url like 'https://%')` |
| Nom de tag | 1 à 30 caractères, pas deux fois le même | `check (char_length(name) between 1 and 30)`, `unique (user_id, name)` |
| Couleur de tag | choix parmi 8 | `check (color in ('indigo', 'lavender', …))` |
| Propriétaire d'une ligne | jamais envoyé par l'app | `default auth.uid()` et RLS `with check` |
| E-mail, mot de passe | format, 6 caractères minimum à l'inscription | Supabase Auth |

Exemple chiffré : une requête qui envoie `price: 0` reçoit le code `23514` (« règle `check` non respectée ») ; un lien `http://netflix.com` aussi. Vérifié par le script de la partie 5.2.

Les règles de l'app sont des fonctions pures testées : `__tests__/validation-test.ts`.

**Le lien profond.** Orbit a le schéma `orbit://` (`app.json`) : un lien `orbit://subscription/<id>` ouvre la fiche d'un abonnement. N'importe qui peut fabriquer un tel lien. Ce qu'il peut faire :

- l'`id` sert seulement de filtre à une requête `select` (`.eq('id', id)`), envoyée comme une valeur, jamais comme du code ;
- la RLS ne renvoie que tes propres lignes : un identifiant d'une autre personne donne « introuvable », et la fiche se ferme ;
- un texte qui n'est pas un identifiant fait échouer la requête : la fiche affiche l'état d'erreur avec « Réessayer ».

L'app n'ouvre jamais une adresse reçue par un lien. Le seul navigateur ouvert (`WebBrowser.openBrowserAsync`) reçoit le lien « Gérer ou résilier », déjà validé en `https://` dans l'app et dans la base.

---

## 8. Le verrouillage biométrique

### 8.1 Ce qu'il fait

Désactivé par défaut. Une fois activé dans le Profil (ou à l'écran 5 de la présentation), l'écran « Orbit est verrouillé » cache tout :

- à l'ouverture de l'app ;
- au retour après **plus de 30 secondes** en arrière-plan (règle dans `src/lib/lock.ts`, testée par `__tests__/lock-test.ts`).

Face ID (iPhone) ou l'empreinte (Android) déverrouille ; le code du téléphone sert de secours, comme le système le propose par défaut. La préférence (`orbit.lock`) est effacée à la déconnexion : une autre personne qui se connecte sur le même téléphone n'hérite pas du réglage.

Testé sur l'iPhone 13 et sur l'émulateur Android (étapes 16 et 16b de la roadmap).

### 8.2 Ce qu'il ne fait pas

Le verrouillage protège **l'écran**, face à quelqu'un qui prend le téléphone déverrouillé. Ce n'est pas un chiffrement :

- les données ne sont pas sur le téléphone, elles sont chez Supabase, protégées par la session et la RLS ;
- la session reste dans AsyncStorage pendant le verrouillage (partie 12) ;
- iOS garde une image d'Orbit dans le sélecteur d'apps, prise avant le verrouillage. Le cahier des charges ne demande pas de la masquer.

---

## 9. Ce que contient l'APK

### 9.1 La commande du cours (1er déc.)

Le cours propose d'exporter le code JavaScript livré et d'y chercher les débuts de clés connues. Depuis `orbit/` :

```bash
npx expo export --platform android --output-dir dist
strings $(find dist -name '*.hbc' | head -n 1) | grep -E "sk_|sb_secret_|AIza|eyJ"
```

- `expo export` produit le même code que celui embarqué dans l'APK, dans un fichier `.hbc` (bytecode Hermes).
- `strings` en sort tous les textes lisibles. `grep` garde ceux qui ressemblent à une clé : `sk_` (Stripe, OpenAI), `sb_secret_` (clé secrète Supabase), `AIza` (Google), `eyJ` (début d'un jeton JWT, comme les anciennes clés Supabase).

`dist/` est ignoré par git.

| Motif | Trouvé | Ce que c'est |
| --- | --- | --- |
| `eyJ` | 0 | aucun jeton |
| `AIza` | 0 | aucune clé Google |
| `sk_` | 5 | des morceaux de mots collés, comme `pushTask_reactNativeWork` ou `never_ask_again` : aucune clé |
| `sb_secret_` | 1 | le texte `'sb_secret_'` de `supabase-js`, qui reconnaît le type d'une clé à son début (`key.startsWith('sb_secret_')`), collé au nom d'une route d'Expo Router. Ce n'est pas une clé. |
| `sb_publishable_` | 1 | la clé publique : attendue |
| `supabase.co` | 2 | l'adresse du projet : attendue |

Contre-vérification : `orbit/.env` ne contient aucune ligne `sb_secret`.

### 9.2 Le reste de l'APK

Vérifié à l'étape 22 : `app-release.apk`, 106 Mo, code natif pour quatre architectures (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`), et le code JavaScript (`assets/index.android.bundle`) avec l'adresse du projet et la clé publique, sans clé secrète.

L'APK est signé avec la **clé de débogage** du modèle Expo : suffisant pour l'installer à la main, pas pour le Play Store (partie 12).

---

## 10. Les autres points du cours

**Logs.** Aucun `console.log`, `console.warn` ni `console.error` dans `orbit/src/` (recherche du 1er déc. : `grep -rn "console\." orbit/src`, aucun résultat). Rien ne s'écrit dans les journaux du téléphone, en développement comme en production.

**HTTPS.** Toutes les requêtes vont à l'adresse `https://…supabase.co`. Les liens « Gérer ou résilier » sont refusés s'ils ne commencent pas par `https://` (partie 7). Les logos des services sont demandés en `https://` au service de favicons de Google (`subscription-icon.tsx`) : Google reçoit le domaine du site saisi (par exemple `netflix.com`), rien d'autre. iOS bloque de lui-même les connexions non chiffrées (App Transport Security) ; aucune exception n'est déclarée dans `app.json`.

**Dépendances.**

- `orbit/package-lock.json` est commité : chaque installation reçoit exactement les mêmes versions.
- Paquets installés avec `npx expo install`, qui choisit les versions compatibles avec le SDK 58. `npx expo-doctor` : 20 vérifications sur 20 (1er déc.).
- `npm audit` (1er déc.) : 27 alertes (25 modérées, 1 haute, 1 critique). Toutes concernent des outils qui tournent **sur le Mac** pour construire, tester ou relire le code : `cross-spawn` (critique, mais seulement sous Windows, quand un outil lance un programme), `zod` (haute, utilisé par le vérificateur ESLint), `glob` et `minimatch` (outils de Jest et d'Expo CLI). Aucune n'est dans le code embarqué dans l'app. `npm audit fix` n'a pas été lancé : il changerait des versions alignées sur le SDK 58 sans passer par `expo install` (partie 12).

**Permissions.** Orbit demande deux autorisations, chacune après une feuille qui explique pourquoi (« Ne rate plus aucun prélèvement », « Garde tes abonnements pour toi ») :

- notifications, pour les rappels locaux ; `enableRemoteNotifications: false` dans `app.json`, donc pas de droit de recevoir des notifications push ;
- biométrie : `NSFaceIDUsageDescription` (« Orbit utilise Face ID pour protéger tes abonnements. ») sur iPhone, `USE_BIOMETRIC` et `USE_FINGERPRINT` sur Android.

Ni appareil photo, ni position, ni contacts, ni calendrier.

**Privacy Manifest, Data Safety.** Ces fiches sont demandées pour publier sur l'App Store et le Play Store. Orbit n'y est pas publiée : non remplies.

**Déconnexion et suppression du compte.**

| | Session | Préférence du verrouillage | Rappels programmés | Autres préférences (thème, présentation…) | Compte et données |
| --- | --- | --- | --- | --- | --- |
| Déconnexion | effacée | effacée | annulés (`use-reminders.tsx`) | gardées | gardés |
| Suppression du compte | effacée | effacée | annulés | effacées | supprimés (Edge Function, `on delete cascade`) |

Les abonnements ne sont jamais copiés sur le téléphone : à la déconnexion, ils disparaissent avec les écrans.

---

## 11. Les trois risques du cours (OWASP Mobile Top 10)

Le cours cite trois risques qui reviennent dans presque tous les projets d'étudiants :

| Risque | Chez Orbit |
| --- | --- |
| M1 : une clé dans le code | Seule la clé publique est dans l'app ; aucune clé secrète dans le dépôt ni dans son historique (parties 3.3 et 9). |
| M3 : une table sans règle d'accès | RLS sur les deux tables, huit règles, testées avec deux comptes (partie 5). |
| M9 : un jeton stocké en clair | **Oui** : la session est dans AsyncStorage. C'est la première amélioration identifiée (partie 12). |

---

## 12. Les limites assumées, et les améliorations identifiées

**1. La session dans AsyncStorage plutôt que dans SecureStore.**
Le cours recommande de ranger le jeton de session dans `expo-secure-store`, que le système chiffre (Keychain sur iPhone, Keystore sur Android). Orbit le range dans AsyncStorage, un fichier non chiffré.

- *Pourquoi ce choix* : c'est le stockage de la stack du cahier des charges et celui de l'exemple de la doc Supabase pour React Native ; il garde aussi les préférences.
- *Le risque* : sur un téléphone « rooté » ou « jailbreaké », ou avec une sauvegarde non chiffrée, quelqu'un pourrait lire le jeton et agir à ta place jusqu'à son expiration. Il n'aurait accès qu'à **tes** lignes : la RLS reste en place.
- *L'amélioration* : passer au client Supabase un stockage fondé sur `expo-secure-store` pour la session, et garder AsyncStorage pour les préférences. Ce changement demande un nouveau build (module natif). Il faudra lire la doc d'Expo et de Supabase au moment de le faire, notamment sur la taille des valeurs que SecureStore accepte.

**2. Sur iPhone, une installation valable 7 jours.**
Sans compte développeur Apple payant, Xcode signe l'app avec une « Personal Team » : elle ne s'installe que sur ses propres appareils, et l'autorisation expire au bout de **7 jours**. Ensuite, Orbit ne s'ouvre plus jusqu'à une nouvelle installation depuis le Mac (étape 22).

- *L'amélioration* : le programme développeur Apple, puis TestFlight pour donner l'app à d'autres iPhone.

**3. Autres points relevés pendant cette vérification.**

- *APK signé avec la clé de débogage* : une clé de signature propre serait nécessaire pour le Play Store et pour garantir qu'une mise à jour vient bien de la même autrice.
- *Alertes `npm audit` des outils de développement* : à revoir à la prochaine version du SDK, avec `npx expo install --fix`.
- *Jeton encore valable jusqu'à une heure après la suppression du compte* : comportement documenté de Supabase. Il ne peut plus être renouvelé, et il n'y a plus aucune ligne à lire avec (étape 17).
- *Identifiant du lien profond* : un identifiant mal formé affiche l'état d'erreur plutôt que « introuvable ». Le vérifier avant la requête donnerait un message plus juste ; ce n'est pas une faille (partie 7).
- *Adresses personnelles dans l'historique git* (partie 3.3) : le dépôt est privé. Les effacer demanderait de réécrire tout l'historique (`git filter-repo`) puis de forcer l'envoi sur GitHub : une opération lourde, qui change l'identifiant de chaque commit. Fait : les adresses sont retirées de l'état actuel. L'historique n'a pas été réécrit.

---

## Pour aller plus loin

- Fiche du cours « Sécurité de l'application mobile » : https://clement-grosieux-m2-react-native.vercel.app/notions/qualite-securite.md
- OWASP Mobile Top 10 : https://owasp.org/www-project-mobile-top-10/
- Expo, variables d'environnement : https://docs.expo.dev/guides/environment-variables/
- Supabase, clés d'API : https://supabase.com/docs/guides/api/api-keys
- Supabase, Row Level Security : https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase, Edge Functions : https://supabase.com/docs/guides/functions
- Journal daté de chaque étape citée : `refs/Orbit — Roadmap.md` (étapes 02 et 05 pour les clés et la RLS, 08b pour le second test à deux comptes, 16 pour le verrouillage, 17 pour la suppression du compte, 22 pour l'APK)
