# Orbit — CLAUDE.md

Orbit est une app mobile (iOS + Android) qui regroupe les abonnements d'un utilisateur, affiche son total mensuel et la date du prochain prélèvement. Projet de TP en React Native + Expo, backend Supabase.

## Sources de vérité

Lire avant toute tâche, dans cet ordre :

1. `refs/Orbit — Cahier des charges V1.md` : périmètre V1, fonctionnalités F1 à F7, règles de calcul, modèle de données Supabase, écrans, stack. En cas de doute sur un comportement, c'est lui qui tranche.
2. `refs/Orbit — Roadmap V1.md` : étapes de réalisation, dans l'ordre. Travailler étape par étape, sans sauter en avant.
3. `refs/Orbit — Maquettes.html` : maquettes et design system (référence visuelle uniquement).
4. `orbit/AGENTS.md` : règles Expo du projet (versions, commandes, routing).

Ne rien ajouter qui figure dans la section « Hors périmètre V1 » du cahier des charges (statistiques, profil, thème sombre, notifications push, multi-devises, etc.), même si les maquettes le montrent.

## Structure du dépôt

```
Orbit/
├── CLAUDE.md
├── refs/     cahier des charges, roadmap, maquettes
├── docs/     documentation technique (.md), generer-pdf.sh, et pdf/ (versions PDF)
└── orbit/    l'app Expo (dépôt git, package.json, src/)
```

Toutes les commandes npm/expo se lancent depuis `orbit/`.

## Règles impératives

### Git

- **Ne jamais faire de commit.** Pas de `git commit`, `git add` en vue d'un commit, `git commit --amend`, ni de rebase/merge.
- **Ne jamais faire de push**, sous aucune forme.
- À la fin de chaque feature, **suggérer** un message de commit (format Conventional Commits, ex. `feat(subscriptions): add creation form with validation`) et la liste des fichiers concernés. C'est l'utilisatrice qui commit.

### Documentation avant implémentation

- **Ne jamais s'appuyer sur ses données d'entraînement** pour une API React Native, Expo, Expo Router, Supabase, date-fns ou toute autre bibliothèque. Les versions du projet sont récentes (Expo SDK 58, React Native 0.88, React 19.3) et les API changent.
- **Toujours consulter la documentation officielle** avant d'implémenter une fonctionnalité :
  - React Native : https://reactnative.dev/docs/getting-started (vérifier la version correspondant à `react-native` dans `orbit/package.json`)
  - Expo (versionnée) : `https://docs.expo.dev/versions/v<major>.0.0/` et l'index https://docs.expo.dev/llms.txt
  - Expo Router : https://docs.expo.dev/router/introduction/
  - Supabase JS / Auth / RLS : https://supabase.com/docs
  - date-fns : https://date-fns.org/docs
- Si la doc contredit ce que tu crois savoir, la doc gagne. Si la doc est introuvable ou ambiguë, le dire plutôt que deviner.
- Installer les dépendances avec `npx expo install <package>`, jamais `npm install` directement.

### Pas d'AI slop

- Code minimal qui répond au besoin de l'étape en cours. Pas d'abstraction, d'option ou de fichier « au cas où ».
- Pas de commentaires qui paraphrasent le code. Un commentaire n'explique que le *pourquoi* non évident (ex. la règle du dernier jour du mois).
- Pas de `console.log` laissé, pas de code mort, pas de TODO vague, pas de fichiers d'exemple du template conservés sans raison.
- Pas de dépendance ajoutée hors de la stack du cahier des charges sans le demander d'abord.
- Pas de texte d'interface inventé : reprendre les libellés du cahier des charges et des maquettes (« Ajouter », « En pause », « Demain », « Dans X jours »…).
- Dans les réponses et la doc : phrases directes, pas d'emojis, pas de superlatifs, pas de résumés gonflés.

## Workflow par étape de la roadmap

1. Relire l'étape dans la roadmap et les sections correspondantes du cahier des charges.
2. Consulter la documentation officielle des API utilisées.
3. Implémenter.
4. Vérifier depuis `orbit/` : `npx tsc --noEmit` et `npx expo lint`. Ne pas déclarer une étape finie si l'un des deux échoue.
5. **Cocher l'étape** dans `refs/Orbit — Roadmap V1.md` (`- [ ]` → `- [x]`). Ne cocher que ce qui est réellement fait et vérifié.
6. **Écrire la documentation technique** dans `docs/` (voir ci-dessous), puis lancer `./docs/generer-pdf.sh` depuis `Orbit/` pour produire le PDF dans `docs/pdf/`.
7. **Suggérer un commit** (message + fichiers), sans l'exécuter.

## Documentation technique (`docs/`)

Après chaque feature ou étape terminée, créer ou mettre à jour un fichier Markdown dans `docs/`, nommé par étape ou feature (ex. `docs/02-auth.md`, `docs/04-creation-abonnement.md`).

**Public : l'utilisatrice, débutante totale en React Native, peu habituée au web.** Elle ne connaît ni la syntaxe JavaScript/TypeScript/JSX ni le vocabulaire (composant, hook, props, state, async, requête, RLS…). Elle lit la doc en PDF.

Contenu attendu :

- **En une phrase** : ce que l'étape apporte, en langage courant, avec la référence F1–F7 du cahier des charges.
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

Phrases courtes, un sujet par paragraphe, pas de jargon non expliqué. `docs/00-mise-en-place.md` et `docs/02-supabase.md` servent de modèles.

## Stack (cf. cahier des charges)

| Besoin | Choix |
| --- | --- |
| Framework | React Native + Expo, TypeScript |
| Navigation | Expo Router, routes dans `orbit/src/app/` |
| Backend / auth | Supabase, `@supabase/supabase-js` |
| Session persistante | `@react-native-async-storage/async-storage` branché sur le client Supabase |
| Dates | `date-fns`, locale `fr` |
| Sélecteur de date | `@react-native-community/datetimepicker` |
| Thème | Clair uniquement |

- Les clés Supabase (URL + clé `anon`) vont dans `orbit/.env`, jamais dans le code versionné. Vérifier que `.env` est dans `.gitignore`.
- Le code hors routes (composants, hooks, utilitaires, client Supabase) reste en dehors de `src/app/`.
- Le projet est parti du template Expo (onglets, `explore.tsx`, thème clair/sombre) : ces éléments ne correspondent pas à la V1 (pas de barre d'onglets, thème clair seul) et seront remplacés au fil de la roadmap.

## Règles métier à ne pas rater

Détail complet dans le cahier des charges ; rappel des points piégeux :

- **Rien de calculé n'est stocké en base** : prochaine échéance, rappel, total et coût annuel se calculent dans l'app à partir de `start_date`.
- **Prochaine échéance** : on ajoute 1 mois / 1 an depuis la date d'origine jusqu'à atteindre aujourd'hui ou après. Si le jour n'existe pas dans le mois, prendre le dernier jour du mois, mais toujours recalculer depuis le jour d'origine (31 jan → 28/29 fév → 31 mars).
- **Total mensuel** : mensuels + annuels ÷ 12, abonnements actifs uniquement, arrondi au centime, format français (« 107,05 € »). Il ignore le filtre par tag.
- **Tri** : actifs par prochaine échéance puis nom ; abonnements en pause à la fin, par nom.
- **Rappel** : 0 j « Aujourd'hui », 1 j « Demain », 2–7 j « Dans X jours », au-delà seulement la date (« 12 nov. »).
- **Suppression d'un tag** : les abonnements passent « sans tag » (`on delete set null`).
- **RLS** activée sur `tags` et `subscriptions`, accès limité à `user_id = auth.uid()`.

Ces fonctions de calcul doivent être pures et isolées dans un module dédié, pour être testables indépendamment de l'UI.

## Design system (extrait des maquettes)

Thème clair V1 :

- Surfaces : `surface #F5F3EE`, `surface-raised #FFFFFF`, `surface-sunken #ECE9E2`
- Texte : `ink #14152B`, `ink-muted #5E6072`
- Lignes : `line #E2DED5`, `line-strong #8A877F`
- Accent : `lime #C8F25A` (texte dessus `#14152B`), `lime-pressed #B3DC45`, `lime-soft #EEF9D2`, `lime-ink #4D5A1A`
- Fond sombre de carte : `night #16173A`, texte `#F5F3EE`, secondaire `#B9BBD6`
- Danger : `danger #BF332B`, `danger-soft #FBE6E4`
- Palette des 8 couleurs de tag (texte blanc dessus) : rouge `#C9372F`, magenta `#B4317A`, bleu `#2F62D9`, violet `#6B46D6`, sarcelle `#0E7A6D`, vert `#3F7D20`, ambre `#A65A08`, gris `#5E6072`. Les sept premières hors vert viennent des maquettes ; le vert a été ajouté pour compléter la palette (contraste 5:1 avec le blanc, conforme WCAG AA).
- Polices : Space Grotesk (titres, montants), Plus Jakarta Sans (texte).
- Typo : montant héro 600 52/56, titre-lg 600 28/34, titre-md 600 20/26, montant 600 17/22, body 400 15/22, body-lg 600 16/22, label 600 13/18, caption 500 12/16, overline 700 11/14.
- Espacements : 4, 8, 12, 16, 20, 24, 32. Rayons : 10, 14, 22, 32, pill.
- Cibles tactiles : 44 px minimum.

Centraliser ces tokens dans `orbit/src/constants/theme.ts` et ne jamais coder une couleur en dur dans un composant.
