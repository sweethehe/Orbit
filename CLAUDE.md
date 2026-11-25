# Orbit — CLAUDE.md

Orbit est une app mobile (iOS + Android) qui regroupe les abonnements d'une personne : ce qu'elle paie chaque mois, quand tombe chaque prélèvement, et où part son argent. Projet de TP (M2, UI / UX mobile) en React Native + Expo, backend Supabase.

## Sources de vérité

Lire avant toute tâche, dans cet ordre :

1. `refs/Orbit — Cahier des charges complet.md` : périmètre complet, fonctionnalités F1 à F12, natives N1 et N2, toasts, animations, règles de calcul, modèle de données, écrans, checklist UI/UX, stack. En cas de doute sur un comportement, c'est lui qui tranche.
2. `refs/Orbit — Roadmap.md` : étapes de réalisation, dans l'ordre. Travailler étape par étape, sans sauter en avant.
3. `refs/Orbit — Maquettes.html` : maquettes en clair et en sombre (référence visuelle). Les pages sont compressées dans le fichier ; les extraire pour lire les libellés et les mesures exactes.
4. `orbit/AGENTS.md` : règles Expo du projet (versions, commandes, routing).

Ne rien ajouter qui figure dans la section « Hors périmètre et évolutions » du cahier des charges (retour haptique, widget, autres fréquences, plusieurs tags ou devises, mode hors connexion avec données en cache ou synchronisation, connexion Google/Apple, push serveur, calendrier du téléphone…).

Exceptions imposées par la checklist du projet final (voir le tableau en tête de `refs/Orbit — Roadmap.md`) : la suppression du compte (étape 17) et un **état hors-ligne** sur les écrans de données (étape 18). Sans réseau, l'écran affiche un état « pas de connexion » distinct de l'erreur serveur, avec « Réessayer » ; l'app ne garde ni ne synchronise aucune donnée hors ligne. Les libellés de ces deux fonctionnalités ne figurent pas dans le cahier des charges : les proposer et les faire valider avant de les coder.

## Structure du dépôt

```
Orbit/          ← dépôt git (GitHub)
├── CLAUDE.md
├── refs/       cahier des charges, roadmap, maquettes
├── docs/       documentation technique (.md), generer-pdf.sh, et pdf/ (versions PDF)
└── orbit/      l'app Expo (package.json, src/, supabase/, __tests__/)
```

Toutes les commandes npm/expo se lancent depuis `orbit/`.

## Règles impératives

### Git

- **Ne jamais faire de commit.** Pas de `git commit`, `git add` en vue d'un commit, `git commit --amend`, ni de rebase/merge.
- **Ne jamais faire de push**, sous aucune forme.
- À la fin de chaque feature, **suggérer** un message de commit (format Conventional Commits, ex. `feat(subscriptions): add creation form with validation`) et la liste des fichiers concernés, y compris `docs/` et la roadmap. C'est l'utilisatrice qui commit.
- Avant tout commit suggéré : `orbit/supabase/seed-demo.sql` doit contenir `ton.email@exemple.com` et non une vraie adresse ; `orbit/.env` ne doit jamais être versionné.

### Documentation avant implémentation

- **Ne jamais s'appuyer sur ses données d'entraînement** pour une API React Native, Expo, Expo Router, Supabase, date-fns, Reanimated, Gesture Handler ou toute autre bibliothèque. Les versions du projet sont récentes (Expo SDK 58, React Native 0.88, React 19.3) et les API changent.
- **Toujours consulter la documentation officielle** avant d'implémenter une fonctionnalité :
  - React Native : https://reactnative.dev/docs/getting-started (vérifier la version correspondant à `react-native` dans `orbit/package.json`)
  - Expo (versionnée) : `https://docs.expo.dev/versions/v<major>.0.0/` et l'index https://docs.expo.dev/llms.txt
  - Expo Router : https://docs.expo.dev/router/introduction/
  - Supabase JS / Auth / RLS : https://supabase.com/docs
  - date-fns : lire la JSDoc des fichiers installés dans `orbit/node_modules/date-fns/` (le site n'est pas lisible sans navigateur)
- Si la doc contredit ce que tu crois savoir, la doc gagne. Si la doc est introuvable ou ambiguë, le dire plutôt que deviner.
- Installer les dépendances avec `npx expo install <package>`, jamais `npm install` directement. Les outils de développement vont dans `devDependencies`.

### Pas d'AI slop

- Code minimal qui répond au besoin de l'étape en cours. Pas d'abstraction, d'option ou de fichier « au cas où ».
- Pas de commentaires qui paraphrasent le code. Un commentaire n'explique que le *pourquoi* non évident (ex. la règle du dernier jour du mois).
- Pas de `console.log` laissé, pas de code mort, pas de TODO vague.
- Pas de dépendance ajoutée hors de la stack du cahier des charges sans le demander d'abord.
- Pas de texte d'interface inventé : reprendre les libellés du cahier des charges et des maquettes. **Tutoiement partout.**
- Dans les réponses et la doc : phrases directes, pas d'emojis, pas de superlatifs, pas de résumés gonflés.

### Simulateur

- `idb` est installé (`~/.idb-venv/bin/idb`), mais ne l'utiliser pour toucher ou taper dans le simulateur **que si l'utilisatrice le demande**. Sinon : lancer l'app, prendre des captures, et lui donner les manipulations à faire.
- Le port 8081 peut être pris par un autre projet : utiliser `npx expo start --port 8082`.

## Workflow par étape de la roadmap

1. Relire l'étape dans la roadmap et les sections correspondantes du cahier des charges et de la maquette.
2. Consulter la documentation officielle des API utilisées.
3. Implémenter.
4. Vérifier depuis `orbit/` : `npx tsc --noEmit`, `npx expo lint` et `npm test`. Ne pas déclarer une étape finie si l'un échoue.
5. **Cocher l'étape** dans `refs/Orbit — Roadmap.md` (`- [ ]` → `- [x]`). Ne cocher que ce qui est réellement fait et vérifié.
6. **Écrire la documentation technique** dans `docs/` (voir ci-dessous), **mettre à jour `docs/guide-orbit.md`**, puis lancer `./docs/generer-pdf.sh` depuis `Orbit/` pour produire les PDF dans `docs/pdf/`.
7. **Suggérer un commit** (message + fichiers), sans l'exécuter.

## Documentation technique (`docs/`)

Après chaque feature ou étape terminée, créer ou mettre à jour un fichier Markdown dans `docs/`, nommé par étape (ex. `docs/09-filtre-recherche.md`), comme indiqué dans la roadmap.

**Le guide `docs/guide-orbit.md`** décrit l'état **actuel** du code (les docs d'étape sont un journal). À chaque étape : mettre à jour la carte des fichiers (partie 5), ajouter ou corriger le parcours concerné (partie 6), ajouter les nouvelles notions (parties 1 à 4) et le lexique (partie 8), changer la ligne « Dernière mise à jour ». Chaque extrait de code doit être copié du code réel.

**Public : l'utilisatrice, débutante totale en React Native, peu habituée au web.** Elle ne connaît ni la syntaxe JavaScript/TypeScript/JSX ni le vocabulaire (composant, hook, props, state, async, requête, RLS…). Elle lit la doc en PDF.

Contenu attendu :

- **En une phrase** : ce que l'étape apporte, en langage courant, avec la référence F1–F12 / N1–N2 du cahier des charges.
- **Notions à connaître** : chaque terme technique nouveau de l'étape, défini simplement, avec une analogie si elle aide. Ne pas redéfinir ceux des docs précédentes ; renvoyer vers le numéro de la doc.
- **Ce qui a été fait** : pour chaque fichier créé ou modifié, son rôle, et le code important montré puis expliqué ligne par ligne (ce que fait chaque mot-clé, chaque symbole inhabituel comme `{{ }}`, `=>`, `?.`, `async/await`). Toujours dire *pourquoi* on fait comme ça.
- **Règles métier** appliquées (calculs, validations), avec un exemple chiffré.
- **Configuration** à faire soi-même, en étapes numérotées et commandes exactes.
- **Vérifier que ça marche** : commandes à taper, ce qu'on doit voir à l'écran.
- **Ce qui reste à surveiller** : limites connues, tests non faits.
- **Pour aller plus loin** : liens vers la documentation officielle consultée.

Elle ne fait pas de backend et découvre Supabase. Dès qu'une étape touche Supabase ou un autre outil externe :

- donner le **chemin exact** dans l'interface (menu de gauche > page > section > bouton), ce qu'on doit voir à l'écran, et les pièges (panneau latéral qui cache un réglage, bouton Save propre à une section) ;
- expliquer chaque élément côté serveur (table, contrainte, fonction SQL, trigger, policy, requête `supabase-js`) : le besoin, une analogie, un exemple chiffré, puis le code ligne par ligne ;
- dire clairement ce que fait la base et ce que fait l'app.

Phrases courtes, un sujet par paragraphe, pas de jargon non expliqué. `docs/00-mise-en-place.md`, `docs/02-supabase.md` et `docs/06-accueil.md` servent de modèles.

## Stack (cf. cahier des charges)

| Besoin | Choix |
| --- | --- |
| Framework | React Native + Expo, TypeScript |
| Navigation | Expo Router, routes dans `orbit/src/app/`, groupe d'onglets (Abonnements, Statistiques, Profil) |
| Données et comptes | Supabase, `@supabase/supabase-js` ; prénom, nom et budget dans `user_metadata` |
| Session et préférences | `@react-native-async-storage/async-storage` |
| Dates | `date-fns`, locale `fr` |
| Sélecteur de date | `@react-native-community/datetimepicker` (v9 : `onValueChange`, pas `onChange`) |
| Graphiques | `react-native-svg` |
| Gestes et animations | `react-native-gesture-handler` (ReanimatedSwipeable), `react-native-reanimated` |
| Notifications (N1) | `expo-notifications` |
| Biométrie (N2) | `expo-local-authentication` |
| Lien « Gérer ou résilier » | `expo-web-browser` |
| Tests | `jest-expo`, `npm test` ; tests de composant avec React Native Testing Library et test de bout en bout avec Maestro (étape 19) |
| Thème | Clair, sombre ou auto (suit le téléphone) |

- Les clés Supabase (URL + clé publique `sb_publishable_…`) vont dans `orbit/.env`, jamais dans le dépôt.
- Le code hors routes (composants, hooks, utilitaires, client Supabase) reste en dehors de `src/app/`.
- N1 et N2 se testent avec un build de développement (`npx expo run:ios`, `npx expo run:android`), pas dans Expo Go.

## Règles métier à ne pas rater

Détail complet dans la section « Règles de calcul » du cahier des charges ; rappel des points piégeux :

- **Rien de calculé n'est stocké en base** : prochaine échéance, rappel, total, coût annuel, économies se calculent dans l'app à partir de `start_date` (et `paused_at`).
- **Prochaine échéance** : on ajoute 1 mois / 1 an depuis la date d'origine jusqu'à atteindre aujourd'hui ou après. Jour absent : dernier jour du mois, toujours recalculé depuis le jour d'origine (31 jan → 28/29 fév → 31 mars).
- **Coût mensuel** : prix d'un mensuel, prix ÷ 12 d'un annuel, 0 en pause et 0 pendant un essai gratuit. **Total mensuel** = somme, arrondi au centime, format français (« 107,05 € »). Il ignore le filtre par tag et la recherche.
- **Essai gratuit** : `start_date` est la fin de l'essai ; en essai tant que cette date n'est pas atteinte. Un essai ne se met pas en pause.
- **Tri** : actifs par prochaine échéance puis nom ; en pause ensuite, par nom.
- **Rappel affiché** : > 7 j la date en gris ; 4–7 j « Dans X jours » ; 2–3 j en orange ; 1 j badge « Demain » ; 0 badge « Aujourd'hui ». Essai : « X jours d'essai restants », « Fin demain », « Fin aujourd'hui ». Le texte porte toujours l'information.
- **Suppression d'un tag** : les abonnements passent « sans tag » (`on delete set null`).
- **RLS** activée sur `tags` et `subscriptions`, accès limité à `user_id = auth.uid()`.

Ces fonctions de calcul sont pures, dans `orbit/src/lib/billing.ts`, et couvertes par des tests dans `orbit/__tests__/`.

## Design system

Toutes les valeurs visuelles sont dans `orbit/src/constants/theme.ts` : palettes claire et sombre (`palettes`), 8 couleurs de tag identifiées par un nom (`tagColors` : indigo, lavender, plum, coral, amber, olive, pine, ocean ; `tags.color` stocke l'identifiant), espacements (`space`), rayons (`radius`), tailles (`size`), typographie (`type`, Space Grotesk et Plus Jakarta Sans), ombres, `hitSlop` et durées d'animation (`motion`). Les composants lisent les couleurs du thème courant avec `useTheme()`.

Ne jamais coder une couleur, une taille ou une police en dur ailleurs que dans `theme.ts`. Cibles tactiles : 44 points minimum.
