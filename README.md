# Orbit

Orbit regroupe les abonnements d'une personne : ce qu'elle paie chaque mois, quand tombe chaque prélèvement, et où part son argent. App mobile iOS et Android, en React Native avec Expo, et Supabase pour les comptes et les données.

**[Télécharger l'APK](https://github.com/sweethehe/Orbit/releases/tag/release)** (Android, Release v1.0.0)

**Auteure** : Maelle AMADOU, TP de M2, cours de développement mobile (UI / UX).

## Sommaire

1. [Ce que fait l'app](#ce-que-fait-lapp)
2. [Installation pas à pas](#installation-pas-à-pas)
3. [Architecture](#architecture)
4. [Choix techniques](#choix-techniques)
5. [Tests](#tests)
6. [Accessibilité : VoiceOver et TalkBack](#accessibilité--voiceover-et-talkback)
7. [Sécurité, IA et documentation](#sécurité-ia-et-documentation)

---

## Ce que fait l'app

| | Fonctionnalité |
| --- | --- |
| F1 | Compte : inscription (prénom, nom, e-mail, mot de passe), connexion, déconnexion, suppression du compte |
| F2 | Ajout d'un abonnement : nom, prix, mensuel ou annuel, date du premier prélèvement, tag, site, essai gratuit, lien « Gérer ou résilier » |
| F3 | Accueil : total mensuel, budget, liste triée par prochaine échéance, badges « Demain » et « Aujourd'hui » |
| F4, F5 | Filtre par tag, recherche, tags créés librement (nom et une couleur parmi 8) |
| F6, F7 | Fiche détail ; modifier, mettre en pause par glissement, supprimer avec « Annuler » pendant 5 secondes |
| F8 | Statistiques : répartition par tag, le plus cher, calendrier du mois, économies |
| F9, F10 | Profil (thème Auto / Clair / Sombre, budget, rappels, verrouillage), exemples pour essayer l'app |
| F11, F12 | Présentation au premier lancement, écran de lancement animé |
| N1 | Notifications locales de rappel : 3 jours avant, la veille, le jour même (`expo-notifications`) |
| N2 | Verrouillage par Face ID ou empreinte (`expo-local-authentication`) |

Chaque écran de données a cinq états : chargement, contenu, vide, erreur serveur et **pas de connexion**, avec « Réessayer ».

Le détail des règles (calcul des échéances, du total, des rappels) est dans le [cahier des charges](<refs/Orbit — Cahier des charges complet.md>).

**Appareils testés** : iPhone 13 (build Release), Xiaomi Note 18 (APK), simulateur iPhone 18 Pro (iOS 27), émulateur Android Medium_Phone (API 37).

---

## Installation pas à pas

Toutes les commandes se lancent depuis le dossier `orbit/`.

### 1. Les outils

| Outil | Version | Pour |
| --- | --- | --- |
| Node.js | 22.13 ou plus (minimum d'Expo SDK 58) | tout |
| Xcode | 26.4 ou plus | build iOS (Mac seulement) |
| Android Studio, SDK Android 36, JDK 17 | voir la doc Expo « Set up your environment » | build Android |
| Maestro | dernière version | test de bout en bout seulement |

Versions du projet : Expo SDK 58, React Native 0.88, React 19.3, TypeScript.

### 2. Les dépendances

```bash
git clone https://github.com/sweethehe/Orbit.git
cd Orbit/orbit
npm install
```

### 3. Le projet Supabase

1. Créer un projet sur [supabase.com](https://supabase.com) (région Europe).
2. **Clés** : copier le modèle, puis le remplir.

   ```bash
   cp .env.example .env
   ```

   - `EXPO_PUBLIC_SUPABASE_URL` : bouton **Connect** en haut du tableau de bord, « Project URL ».
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` : **Project Settings > API Keys**, la **Publishable key** (`sb_publishable_…`). Jamais la Secret key.

   `.env` est ignoré par git. Expo copie ces deux valeurs dans l'app au moment du build.

3. **Tables et règles d'accès** : **SQL Editor > New query**, coller puis **Run**, dans cet ordre :
   1. `orbit/supabase/schema.sql` : les tables `tags` et `subscriptions`, leurs contraintes, la RLS et ses huit règles ;
   2. `orbit/supabase/migration-01.sql` : couleurs de tag par nom, essai gratuit, lien de gestion, date de pause.

   Résultat attendu : « Success. No rows returned ».

4. **Inscription sans e-mail de confirmation** : **Authentication > Sign In / Providers**, désactiver **Confirm email** dans la partie du haut, puis **Save**. Attention : le panneau latéral « Email », plus bas, ne contient pas ce réglage.
5. **Suppression du compte** : **Edge Functions > Deploy a new function > Via Editor**. Remplacer l'exemple par le contenu de [`orbit/supabase/functions/delete-account/index.ts`](orbit/supabase/functions/delete-account/index.ts), nommer la fonction `delete-account` exactement, puis **Deploy function**. Laisser la vérification du jeton (« Verify JWT ») activée. Aucun secret à ajouter : Supabase fournit la clé secrète à la fonction.

   Vérification (doit afficher `401`) :

   ```bash
   curl -s -o /dev/null -w "%{http_code}\n" -X POST "$(grep EXPO_PUBLIC_SUPABASE_URL .env | cut -d= -f2)/functions/v1/delete-account"
   ```

6. *Facultatif* : `orbit/supabase/seed-demo.sql` remplit un compte existant. Remplacer `ton.email@exemple.com` par l'adresse du compte avant de l'exécuter, et ne pas commiter cette modification. Dans l'app, « Essayer avec des exemples » charge aussi des données d'exemple.

### 4. Lancer l'app : build de développement

Les notifications et Face ID ne marchent pas dans Expo Go. On utilise un **build de développement** : l'app Orbit est compilée et installée, et son code JavaScript est servi par Metro.

```bash
npx expo run:ios        # simulateur iOS
npx expo run:ios --device   # iPhone branché au Mac
npx expo run:android    # émulateur ou téléphone Android branché
```

Ensuite, pour relancer Metro sans recompiler : `npx expo start` (ou `npx expo start --port 8082` si le port 8081 est pris).

Les dossiers `orbit/ios/` et `orbit/android/` sont générés depuis `app.json`. Après un changement de `app.json` ou de module natif : `npx expo prebuild --clean`, puis `run:ios` ou `run:android`.

**iPhone sans compte développeur payant** : Xcode signe avec une « Personal Team ». Ouvrir `orbit/ios/orbit.xcworkspace`, onglet **Signing & Capabilities**, choisir son identifiant Apple ; sur l'iPhone, approuver le développeur dans **Réglages > Général > VPN et gestion de l'appareil**. L'autorisation expire au bout de 7 jours (voir [docs/securite.md](docs/securite.md), partie 12).

### 5. L'APK Android

```bash
npx expo run:android --variant release --no-install --no-bundler
```

Le fichier : `orbit/android/app/build/outputs/apk/release/app-release.apk` (environ 106 Mo, quatre architectures). Il embarque le code JavaScript : pas besoin de Metro. On l'installe en l'envoyant sur le téléphone (Google Drive, puis « Installer ») ou avec `adb install -r <chemin de l'APK>`. Il est signé avec la clé de débogage : installable à la main, pas publiable sur le Play Store.

Installé et ouvert sur un Xiaomi Note 18 le 1er décembre 2026 (étape 22 de la roadmap).

---

## Architecture

### Les dossiers

Dans cette partie, les chemins courts (`lib/billing.ts`, `app/(app)/(tabs)/index.tsx`…) partent de `orbit/src/`.

```
orbit/
├── src/
│   ├── app/          les écrans (Expo Router : un fichier = un écran)
│   ├── components/   briques d'interface ; ne parlent pas à Supabase
│   ├── hooks/        état partagé entre écrans (session, thème, abonnements, rappels, verrouillage…)
│   ├── lib/          calculs purs, validation, requêtes Supabase, notifications
│   ├── constants/    theme.ts : toutes les couleurs, tailles, polices, durées
│   └── types/        database.ts : la forme des tables, en TypeScript
├── supabase/         schéma SQL, migration, données de démo, Edge Function, test à deux comptes
├── __tests__/        tests unitaires et de composant (Jest)
├── .maestro/         test de bout en bout (Maestro)
└── app.json          nom, icônes, splash, identifiants, plugins natifs
```

Le code est rangé en couches. Chacune ne parle qu'à celle du dessous :

```
Écran (app/)                ce qu'on voit, et ce qui se passe quand on touche
   ↓
Composants (components/)    affichage
Hooks (hooks/)              données et état partagés
   ↓
Logique (lib/)              calculs, validation, requêtes
   ↓
Supabase (serveur)          comptes, tables, RLS, Edge Function
```

Un calcul comme la prochaine échéance est écrit une seule fois, dans `lib/billing.ts`. L'accueil, la fiche, les statistiques, les toasts et les notifications l'utilisent tous, et il est testé sans lancer l'app. **Rien de calculé n'est stocké en base** : échéances, totaux et économies se recalculent à partir de `start_date` et `paused_at`.

### Le chemin d'une donnée, de Supabase à l'écran

Exemple : la liste de l'accueil.

1. **La requête** (`lib/subscriptions.ts`). Elle demande tous les abonnements, avec leur tag, en une seule requête :

   ```ts
   const { data, error } = await supabase.from('subscriptions').select(SELECT_WITH_TAG);
   ```

   `SELECT_WITH_TAG` vaut `'*, tag:tags(id, name, color)'` : toutes les colonnes, plus le tag relié.

   L'app ne filtre pas par personne : la RLS ne renvoie que les lignes dont `user_id` est celui de la session.

2. **Le hook** (`hooks/use-subscriptions.ts`). Il lance les abonnements et les tags en parallèle, garde le résultat en mémoire, et dit à l'écran quoi montrer (`view` : `loading`, `offline`, `error` ou le contenu) :

   ```ts
   const [nextSubscriptions, nextTags] = await Promise.all([fetchSubscriptions(), fetchTags()]);
   ```

   Il recharge quand l'écran redevient visible (`useFocusEffect`), après chaque modification faite n'importe où (`onSubscriptionsChange`) et au retour du réseau (`useOnReconnect`).

3. **L'écran** (`app/(app)/(tabs)/index.tsx`). Il trie et filtre à chaque affichage, avec des fonctions pures :

   ```tsx
   const visible = filterSubscriptions(sortSubscriptions(subscriptions), activeTag?.id ?? null, query);
   ```

4. **Les composants** affichent : `TotalCard` reçoit **tous** les abonnements (le total ignore le filtre), `SubscriptionRow` reçoit chaque ligne et calcule son rappel avec `lib/billing.ts`.

Dans l'autre sens, une écriture (`createSubscription`, `setSubscriptionPaused`, `deleteSubscription`…) passe par `lib/subscriptions.ts`, puis prévient les écrans ouverts, qui se rechargent.

### La navigation

```
app/
├── _layout.tsx              cadre racine : polices, thème, session, splash ; garde connecté / pas connecté
├── sign-in.tsx              Connexion
├── sign-up.tsx              Inscription
└── (app)/                   écrans réservés aux personnes connectées
    ├── _layout.tsx          pile ; verrouillage, toasts, rappels, présentation
    ├── (tabs)/
    │   ├── _layout.tsx      barre d'onglets
    │   ├── index.tsx        Abonnements (accueil)
    │   ├── statistics.tsx   Statistiques
    │   └── profile.tsx      Profil
    ├── subscription-form.tsx    ajout et modification (modale)
    └── subscription/[id].tsx    fiche détail
```

Les parenthèses `(app)` et `(tabs)` forment des groupes : elles n'apparaissent pas dans l'adresse de l'écran. Le cadre racine choisit les écrans permis avec `Stack.Protected` :

```tsx
<Stack.Protected guard={!!session}>
  <Stack.Screen name="(app)" />
</Stack.Protected>
<Stack.Protected guard={!session}>
  <Stack.Screen name="sign-in" />
  <Stack.Screen name="sign-up" />
</Stack.Protected>
```

Les écrans ne se poussent pas les uns les autres : à la connexion, la session change et le garde ouvre `(app)` ; à la déconnexion, il ramène sur Connexion.

---

## Choix techniques

| Choix | Pourquoi |
| --- | --- |
| **Supabase** (`supabase-js`) | Comptes et base de données dans un seul service, sans serveur à écrire. La base est en SQL et la sécurité se règle dans la base elle-même (RLS) : la clé publique dans l'app ne donne accès qu'aux lignes de la personne connectée. Une seule fonction serveur (Edge Function) pour ce qui demande la clé secrète : la suppression du compte. Prénom, nom et budget vont dans `user_metadata`, sans table de plus. |
| **AsyncStorage** | Pour ce qui reste sur le téléphone : la session Supabase (stockage proposé par la doc de Supabase) et les préférences (thème, rappels, verrouillage, présentation vue). Les préférences commencent toutes par `orbit.`, ce qui permet de les effacer d'un coup à la suppression du compte. Limite assumée pour la session : voir [docs/securite.md](docs/securite.md). |
| **Pas de TanStack Query** | Deux tables, peu de lignes, et pas de cache hors ligne (hors périmètre du cahier des charges). Un hook (`orbit/src/hooks/use-subscriptions.ts`), `useFocusEffect` et une liste d'écouteurs suffisent à recharger au bon moment. Une bibliothèque de cache aurait ajouté une notion de plus (clés de requête, invalidation) sans rien changer à l'écran. |
| **Validation maison** (`orbit/src/lib/validation.ts`) | Une dizaine de règles simples (e-mail, mot de passe, nom de 1 à 50 caractères, prix > 0, lien en `https://`…), chacune une fonction pure qui rend le message d'erreur en français du cahier des charges. Testées par `orbit/__tests__/validation-test.ts`. Une bibliothèque de schémas (zod) n'apportait rien de plus pour ces règles et sortait de la stack prévue. Les mêmes règles sont vérifiées une seconde fois par la base (contraintes `check`). |
| **Notifications locales** | Les dates de rappel se calculent dans l'app à partir de `start_date`. L'app programme elle-même les notifications sur le téléphone, qui les affiche même app fermée et sans réseau. Pas de serveur d'envoi, pas de jeton push, pas de compte développeur Apple payant (`enableRemoteNotifications: false`). Elles sont reprogrammées à chaque modification. |
| **APK local** plutôt qu'EAS Build | `npx expo run:android --variant release` fabrique l'APK sur le Mac, sans compte Expo ni `eas.json`, et lit `.env` sur place. EAS ne reçoit pas les fichiers ignorés par git : il aurait fallu recopier les clés chez lui. Le Play Store n'est pas demandé. |
| **Expo Router** | Un fichier = un écran ; les groupes `(app)` et `(tabs)` et `Stack.Protected` font la séparation connecté / pas connecté sans code de navigation. |
| **Reanimated et Gesture Handler** | Glissement des lignes (`ReanimatedSwipeable`) et animations calculées hors du fil JavaScript, donc fluides ; chaque animation devient un fondu avec « Réduire les animations ». |
| **`orbit/src/constants/theme.ts`** | Seul fichier qui contient des couleurs, tailles, polices et durées. Palettes claire et sombre ; aucune couleur en dur ailleurs. |

Chaque choix est daté dans la [roadmap](<refs/Orbit — Roadmap.md>) : `expo-network` contre NetInfo (étape 18), Edge Function (étape 17), APK local contre EAS (étape 22).

---

## Tests

### Tests unitaires et de composant (Jest)

```bash
npm test
```

Résultat attendu : `Tests: 161 passed`, 15 fichiers.

- **Unitaires** (12 fichiers `orbit/__tests__/*-test.ts`) : calculs de `lib/` sans téléphone ni réseau. Prochaine échéance (dont la règle du 31 janvier → 28 février → 31 mars), coût mensuel, total, tri, rappels, statistiques, recherche, validation, messages des toasts, règle des 30 secondes du verrouillage, état hors-ligne, suppression du compte (avec Supabase remplacé par une doublure).
- **De composant** (`text-field-test.tsx`, `load-failure-test.tsx`, `accessibility-test.tsx`, avec React Native Testing Library) : un champ affiche son erreur ; l'état « Pas de connexion » et son bouton « Réessayer » ; les rôles et états annoncés au lecteur d'écran.

Vérifications à lancer avec les tests :

```bash
npx tsc --noEmit    # types
npx expo lint       # erreurs courantes
```

### Test de bout en bout (Maestro)

Le scénario [`orbit/.maestro/ajout-abonnement.yaml`](orbit/.maestro/ajout-abonnement.yaml) pilote la vraie app : connexion, ajout d'un abonnement, vérification dans la liste, suppression. Il passe la présentation et la fenêtre « Enregistrer le mot de passe ? » d'iOS si elles apparaissent.

Préparation : installer Maestro (`curl -fsSL "https://get.maestro.mobile.dev" | bash`), créer dans l'app un **compte de test dédié**, puis lancer Metro et installer le build de développement sur le simulateur ou l'émulateur. Sur Android, fermer Expo Go avant le test.

```bash
read "EMAIL?E-mail du compte de test : "; read -s "PASSWORD?Mot de passe : "; echo

# iOS
maestro test -e APP_ID=com.its-enoraaa.orbit -e EMAIL="$EMAIL" -e PASSWORD="$PASSWORD" .maestro/ajout-abonnement.yaml

# Android (identifiant sans tiret)
maestro test -e APP_ID=com.itsenoraaa.orbit -e EMAIL="$EMAIL" -e PASSWORD="$PASSWORD" .maestro/ajout-abonnement.yaml
```

`read -s` évite que le mot de passe reste dans l'historique du terminal. Réussi sur le simulateur iOS et l'émulateur Android le 30 novembre 2026.

### Test de sécurité à deux comptes (contre le vrai serveur)

```bash
node --env-file=.env supabase/tests/delete-account-test.mjs
```

Crée deux comptes jetables A et B, vérifie que la fonction de suppression refuse un appel sans jeton ou avec un faux jeton, et que A ne peut supprimer que lui-même, même en visant B. Résultat attendu : 7 lignes `OK`. Voir [docs/securite.md](docs/securite.md).

---

## Accessibilité : VoiceOver et TalkBack

Ce que l'app fait pour les lecteurs d'écran :

- chaque bouton a un rôle et un nom, y compris les boutons-icônes (« Ajouter un abonnement, bouton ») ;
- une ligne d'abonnement se lit d'une traite : « Netflix, 13,49 € par mois, prélevé demain » ; de même pour le total, l'anneau, les échéances, les blocs des statistiques ;
- chaque geste a un équivalent : actions « Mettre en pause » / « Reprendre » et « Supprimer » sur chaque ligne, « Modifier le tag » sur chaque tag ;
- les états sont annoncés : onglet sélectionné, interrupteur activé, filtre coché, bouton occupé ;
- les toasts et l'état « Pas de connexion » sont lus dès qu'ils apparaissent ;
- ce qui est caché n'est pas lu : panneaux de glissement fermés, écrans voisins de la présentation, écran sous une fenêtre de confirmation ;
- le texte agrandi est respecté jusqu'à la plus grande taille standard ; au-delà, les éléments passent l'un sous l'autre ; « Réduire les animations » remplace les mouvements par des fondus.

### Ce qui a été testé

| Test | Outil | Résultat |
| --- | --- | --- |
| Rôles et états annoncés (puce bouton ou bouton radio, option du thème cochée) | Jest, `accessibility-test.tsx` | Passe |
| « Pas de connexion » lu dès son apparition, état et bandeau | VoiceOver, iPhone 13 | Conforme (30 nov. 2026) |
| Bandeau « Pas de connexion » lu | TalkBack, émulateur Android | Conforme (30 nov. 2026) |
| Les 11 manipulations prévues : accueil élément par élément, actions d'une ligne, fenêtre de confirmation isolée, tag, onglets, statistiques, fiche, formulaire, profil, présentation, toast | VoiceOver (iPhone 13), TalkBack (émulateur Android) | À faire pendant la recette au toucher (étape 22 de la roadmap) |

Maestro lit l'écran comme un lecteur d'écran : le scénario de bout en bout touche les boutons par leur nom accessible (« Ajouter un abonnement », la ligne « Test Maestro, … » lue d'une traite), ce qui vérifie au passage ces libellés. Les champs, eux, sont trouvés par `testID`.

---

## Sécurité, IA et documentation

- [docs/securite.md](docs/securite.md) : checklist sécurité, point par point, avec la preuve.
- [docs/ia.md](docs/ia.md) : comment l'IA a été utilisée et encadrée.
- [`refs/`](refs/) : cahier des charges, roadmap (étapes et journal daté de chacune), maquettes.
- [`CLAUDE.md`](CLAUDE.md) et [`orbit/AGENTS.md`](orbit/AGENTS.md) : les règles données à l'IA.

Les fichiers `docs/…` cités par la roadmap et par `CLAUDE.md` (une doc d'explication par étape, un guide et leurs PDF) sont des notes personnelles d'apprentissage : ils restent hors du dépôt.
