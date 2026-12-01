# Orbit et l'IA

## En une phrase

Orbit a été codée avec Claude Code, encadré par des fichiers de règles, la documentation officielle et une roadmap découpée en étapes. Les décisions, les tests sur téléphone et les commits sont restés de mon côté.

---

## 1. Les outils

| Outil | Modèle | À quoi il a servi |
| --- | --- | --- |
| **Claude Code**, dans VS Code | Claude Opus 5.5 | écrire le code, les scripts SQL, les tests et les notes d'explication, étape par étape |
| Sous-agents de Claude Code (« web-fetch ») | Claude Haiku 5.5 pour une partie | lire une page de documentation officielle et en rendre l'essentiel, sans remplir la conversation principale |
| **claude.ai** | — | cadrer le projet : rédiger avec moi le cahier des charges, la roadmap et `CLAUDE.md` |
| **Claude Design** | — | produire les maquettes claires et sombres (`refs/Orbit — Maquettes.html`) |
| **Un second Claude**, dans un Projet claude.ai | — | m'expliquer chaque étape terminée et préparer la soutenance (partie 4) |

Mot à connaître : un **agent** est une IA qui ne se contente pas de répondre. Elle agit : elle lit des fichiers, lance des commandes, écrit du code, puis regarde le résultat. Claude Code est un agent ; il travaille dans le dossier du projet, sur mon Mac.

---

## 2. Ce qui a guidé l'IA

Une IA apprend sur des textes anciens. Pour un projet en Expo SDK 58, React Native 0.88 et React 19.3, sorties récemment, ce qu'elle « sait » est souvent périmé. Le travail a donc été encadré à quatre niveaux.

### 2.1 `CLAUDE.md`, à la racine du dépôt

Claude Code lit ce fichier au début de chaque conversation. C'est le règlement du projet. Il contient :

- **les sources de vérité**, dans l'ordre : le cahier des charges, la roadmap, les maquettes, `orbit/AGENTS.md`. « En cas de doute sur un comportement, c'est [le cahier des charges] qui tranche » ;
- **ce qui est hors périmètre** : ne rien ajouter de la liste « Hors périmètre et évolutions » ;
- **Git** : ne jamais faire de commit ni de push ; à la fin de chaque étape, *suggérer* un message de commit et la liste des fichiers ;
- **la documentation avant le code** : « Ne jamais s'appuyer sur ses données d'entraînement » pour une bibliothèque ; consulter la doc officielle de la version installée ; « Si la doc contredit ce que tu crois savoir, la doc gagne » ;
- **pas d'« AI slop »** : code minimal, pas de commentaire qui répète le code, pas de `console.log` oublié, pas de dépendance hors de la stack sans me demander, pas de texte d'interface inventé ;
- **le simulateur** : prendre des captures, mais ne toucher l'écran à ma place (avec l'outil `idb`) que si je le demande ;
- **le déroulé d'une étape** : relire, consulter la doc, coder, vérifier, cocher la roadmap, écrire la doc, suggérer le commit ;
- **le public de la documentation** : moi, débutante en React Native, qui lis la doc en PDF ; chaque notion expliquée, chaque extrait de code copié du vrai code ;
- **les règles métier piégeuses** (dernier jour du mois, essai gratuit, tri, rappels) et le **design system** (`theme.ts`, cibles de 44 points).

### 2.2 `orbit/AGENTS.md`

Fichier fourni par le modèle de projet Expo. Il dit à l'IA, en substance : « Expo a changé, ne te fie pas à ta mémoire ». Il impose de lire la version d'`expo` dans `package.json`, puis la doc de cette version (`https://docs.expo.dev/versions/v58.0.0/`) et l'index `https://docs.expo.dev/llms.txt`. Il donne aussi les commandes (`npx expo install`, `npx expo lint`, `npx tsc --noEmit`) et la règle des dossiers `ios/` et `android/`, régénérés depuis `app.json`.

### 2.3 La documentation officielle imposée

| Bibliothèque | Source |
| --- | --- |
| React Native | reactnative.dev, à la version de `package.json` |
| Expo, Expo Router | docs.expo.dev, pages versionnées v58 |
| Supabase (JS, Auth, RLS, Edge Functions) | supabase.com/docs |
| date-fns | les commentaires des fichiers installés dans `orbit/node_modules/date-fns/` (le site ne se lit pas sans navigateur) |
| Reanimated, Gesture Handler | docs.swmansion.com |

Les conversations de Claude Code gardent la trace de chaque page lue. Sur tout le projet, **392 pages** ont été ouvertes :

| Site | Pages |
| --- | --- |
| docs.expo.dev | 102 |
| docs.maestro.dev (test de bout en bout) | 84 |
| docs.swmansion.com (Reanimated, Gesture Handler) | 56 |
| reactnative.dev | 46 |
| supabase.com | 39 |
| Callstack (React Native Testing Library) | 34 |
| developer.apple.com, help.apple.com | 14 |
| developer.android.com, react.dev, date-fns.org, GitHub, cours | 17 |

Chaque note d'étape (partie 3.6) se termine par « Pour aller plus loin » : la liste des pages consultées pour cette étape.

Quand la doc ne répondait pas, l'IA est allée lire le **code installé** de la bibliothèque, dans `node_modules/`, et l'a signalé. Exemples : le comportement d'`expo-local-authentication` quand on l'appelle deux fois (étape 16b), la reprise de session sans réseau dans `@supabase/auth-js` (étape 18), les valeurs de taille de texte dans React Native 0.88 (étape 21).

### 2.4 Skills et MCP

Un **skill** est un mode d'emploi qu'on donne à Claude pour une tâche précise. Un **MCP** est un branchement qui donne à Claude l'accès à un outil extérieur (un agenda, un logiciel…).

- **Skill utilisé** : `pdf`, une fois, dans l'une des premières conversations.
- **MCP** : aucun n'a été appelé pendant le projet.
- **Plugin `expo`** : activé dans `orbit/.claude/settings.json`, mais non installé sur ce Mac. Il n'a pas servi : `AGENTS.md` et la doc officielle ont joué ce rôle.
- **Sous-agents** : 37 lectures de documentation confiées à un agent « web-fetch », qui lit la page et rend un résumé cité.

Ces chiffres viennent de l'historique des conversations de Claude Code, relu le 1er décembre 2026.

---

## 3. Comment j'ai travaillé

### 3.1 Une étape de la roadmap par conversation

`refs/Orbit — Roadmap.md` découpe l'app en étapes, de 00 (mise en place) à 23 (ce rendu). Chaque conversation avec Claude Code traitait **une seule étape**, dans l'ordre, sans prendre d'avance.

Pourquoi : une conversation courte garde l'IA concentrée sur un sujet. Chaque étape finit par un état stable, vérifié et commité, sur lequel la suivante s'appuie. Si une étape tourne mal, on la reprend sans toucher aux autres.

La roadmap sert aussi de journal : sous chaque étape, un paragraphe daté dit ce qui a été fait, vérifié, et ce qui reste.

### 3.2 Les vérifications à chaque étape

Une étape n'est pas finie tant que ces trois commandes ne passent pas, depuis `orbit/` :

| Commande | Ce qu'elle vérifie |
| --- | --- |
| `npx tsc --noEmit` | les types : pas de faute dans les noms, pas de nombre à la place d'un texte |
| `npx expo lint` | les erreurs courantes et les règles de React |
| `npm test` | les 161 tests (au 1er déc.) |

À cela s'ajoutent, selon l'étape : le test à deux comptes contre Supabase (étapes 05, 08b, 17, 22), `npx expo-doctor`, et le scénario Maestro (étape 19).

### 3.3 Les décisions restent les miennes

Quand une étape demandait un choix, l'IA présentait les options, avec la doc à l'appui, et attendait ma réponse. Exemples :

- `expo-network` plutôt que NetInfo pour l'état hors-ligne (étape 18) ;
- une Edge Function pour supprimer le compte (étape 17) ;
- l'APK local plutôt qu'EAS Build (étape 22) ;
- les deux composants à tester, et un compte de test dédié pour Maestro plutôt que le compte de démo (étape 19).

Les **textes d'interface** absents du cahier des charges (suppression du compte, état hors-ligne) ont été proposés, puis validés par moi, puis ajoutés au cahier des charges **avant** d'être codés.

### 3.4 Les tests sur appareil : faits par moi

L'IA lançait l'app sur le simulateur et prenait des captures. Les manipulations au toucher, sur l'iPhone 13, sur l'émulateur Android et sur le Xiaomi Note 18, je les ai faites moi-même, à partir de la liste « Vérifier que ça marche » de chaque doc. Je rapportais ensuite ce qui passait et ce qui échouait ; l'IA corrigeait, et ne cochait la roadmap qu'après mon retour.

### 3.5 Les commits : faits par moi, jamais par l'IA

`CLAUDE.md` interdit à l'IA tout commit et tout push. À la fin d'une étape, elle propose un message au format Conventional Commits (par exemple `feat(a11y): audit accessibility, large text layout and screen reader fixes`) et la liste des fichiers. Je relis les changements, puis je fais le commit.

Avant chaque commit : `seed-demo.sql` doit contenir `ton.email@exemple.com`, et `orbit/.env` ne doit jamais être versionné.

### 3.6 La documentation, puis un second Claude pour comprendre

Après chaque étape, Claude Code écrit une note d'explication pour une débutante : notions, code expliqué ligne par ligne, chemin exact dans le tableau de bord de Supabase, vérifications. Un guide décrit l'état actuel de l'app ; les notes numérotées sont le journal. Un script en fait des PDF. Ces notes sont mon support d'apprentissage : elles restent sur mon Mac, hors du dépôt. Le journal daté de chaque étape, lui, est dans la roadmap.

Je donnais ensuite ces PDF à **un second Claude**, dans un Projet claude.ai. Il ne touche pas au code. Il m'explique l'étape, répond à mes questions, et me fait réviser pour la soutenance. Séparer les deux rôles évite que celui qui a écrit le code soit aussi celui qui juge si je l'ai compris.

---

## 4. Les erreurs rencontrées et corrigées

Exemples pris dans les notes d'étape. Chacun dit comment l'erreur a été vue, et à quelle étape de la roadmap.

### 4.1 Ce que l'IA « savait » était périmé

| Erreur | Comment on l'a vue | Correction | Étape |
| --- | --- | --- | --- |
| Le sélecteur de date s'utilise avec `onChange` dans la plupart des exemples en ligne | lecture de la doc de la version installée (9) | `onValueChange` ; `onChange` est déprécié | 08 |
| Les clés Supabase `anon` et `service_role` | doc Supabase des clés d'API | nouvelles clés `sb_publishable_` et `sb_secret_` | 02 |
| `run:ios` ne relit pas `app.json` si le dossier `ios/` existe : l'app compilée n'avait pas la phrase Face ID, et iOS demandait le code à la place | essai sur l'iPhone, puis recherche de la clé dans `ios/orbit/Info.plist` | `npx expo prebuild` avant le build, à chaque changement de plugin | 16 |
| Le build Release Android échouait (`window is not defined`) | premier build Release | retiré `web.output: "server"`, laissé par le modèle de projet | 18 |

### 4.2 Ce qui ne se voyait que sur un vrai téléphone

| Erreur | Comment on l'a vue | Correction | Étape |
| --- | --- | --- | --- |
| Un liseré rouge et vert autour de chaque ligne, sur Android seulement | test sur l'émulateur Android | panneaux de glissement invisibles tant que la ligne ne s'écarte pas | 17b |
| Le texte du Profil parlait de Face ID sur Android | idem | texte propre à Android | 17b |
| Au retour du réseau, l'écran restait sur « Pas de connexion » | test hors-ligne sur le simulateur iOS | l'app redemande l'état du réseau toutes les 3 secondes quand elle est hors-ligne | 18 |
| Puis l'erreur serveur s'affichait une seconde avant les données | idem, après la correction | deux vérifications du réseau se contredisaient : une seule gardée | 18 |
| Texte agrandi au maximum : total affiché « 9.. », « Demain » écrit à la verticale, onglets qui se chevauchent | tests sur l'iPhone 13 | plafonds de taille et éléments l'un sous l'autre au-delà de la plus grande taille standard | 16b, 21 |
| La présentation passait par-dessus l'écran verrouillé | simulateur iOS | la présentation attend le déverrouillage | 20 |

### 4.3 Les pièges anticipés grâce à la lecture du code des bibliothèques

| Piège | Ce qu'on a lu | Ce qu'on a fait | Étape |
| --- | --- | --- | --- |
| Lancer Face ID à chaque retour au premier plan aurait fait une boucle : la fenêtre Face ID elle-même fait passer l'app en « inactive » puis « active » | code d'`expo-local-authentication` : rien n'empêche deux demandes sur iOS | un drapeau : Face ID se lance tout seul une fois par verrouillage | 16b |
| Ouvrir l'app sans réseau avec un jeton expiré renvoyait vers Connexion | code de `@supabase/auth-js` | « Pas de connexion », puis nouvelle demande de session au retour du réseau | 18 |

### 4.4 Les tests qui échouaient pour une autre raison que le code

| Erreur | Cause | Correction | Étape |
| --- | --- | --- | --- |
| Maestro : « Element not found » sur le champ Nom du service | touché pendant l'animation d'ouverture du formulaire | attente ajoutée avant le formulaire | 19 |
| Maestro sur iOS : formulaire caché | fenêtre système « Enregistrer le mot de passe ? » | le scénario la ferme avec « Plus tard » | 19 |
| Maestro sur Android : échec sur « Profil » | Expo Go, ouvert en arrière-plan, reprenait le premier plan | Expo Go à fermer avant le test | 19 |
| Les tests de composant ne démarraient plus | Reanimated demande une préparation propre à Jest | `jest-setup.js`, d'après la doc de Reanimated | 20 |
| `run:android` : « Activity not started » | l'émulateur venait de démarrer et n'était pas déverrouillé | déverrouiller, puis relancer | 22 |

### 4.5 Les erreurs de l'IA attrapées en relecture

| Erreur | Comment on l'a vue | Correction | Étape |
| --- | --- | --- | --- |
| Un `theme.ts` envoyé avec la nouvelle maquette aurait écrasé celui de l'app : tailles des étapes 09 et 10 perdues, tour de lancement à 1,2 s au lieu de 4 s | comparaison avec le fichier existant avant de copier | seules les deux nouvelles couleurs reprises | 10 |
| Une note d'étape contenait de vraies adresses e-mail (comptes de test) | vérification du dépôt, étapes 22 et 23 | remplacées par des adresses d'exemple | 05, `securite.md` |
| Un toast prévu par le cahier des charges (« Ton essai … est devenu payant ») n'existe pas dans le code | relecture du cahier pendant la recette | signalé dans le journal de l'étape 22 ; pas encore codé | 22 |

---

## 5. Ce que j'en retiens

- **Les règles écrites comptent plus que les demandes.** Ce qui est dans `CLAUDE.md` s'applique à chaque conversation ; une consigne donnée une fois dans le chat s'oublie à la suivante.
- **Imposer la doc officielle a évité beaucoup d'erreurs**, mais pas toutes : plusieurs pièges ne se voyaient que sur un vrai téléphone ou sur Android. Les tests au toucher restent indispensables.
- **L'IA n'est pas une preuve.** Ce qui compte comme vérifié, ce sont les commandes qui passent, les tests à deux comptes contre le vrai serveur, et mes essais sur appareil, notés avec leur date dans la roadmap.
- **Comprendre avant de commiter.** Le second Claude et les docs m'ont permis d'expliquer chaque partie du code, pas seulement de la livrer.

---

## Pour aller plus loin

- `CLAUDE.md` et `orbit/AGENTS.md` : les règles données à l'IA.
- `refs/Orbit — Roadmap.md` : les étapes et le journal daté de chacune.
- Index de la doc Expo pour les IA : https://docs.expo.dev/llms.txt
