# Étape 00 — Mise en place du projet

## En une phrase

On a nettoyé le projet de départ créé par Expo, et on a installé les outils dont Orbit aura besoin. Aucune fonctionnalité visible n'a encore été ajoutée : c'est la préparation du chantier.

---

## 1. Les notions à connaître avant de lire la suite

Si un mot te bloque plus loin, reviens ici.

**React Native**
Une façon d'écrire une application mobile avec le langage JavaScript (ici TypeScript, voir plus bas). On écrit le code une fois, et il tourne sur iPhone et sur Android.

**Expo**
Une boîte à outils posée au-dessus de React Native. Elle évite d'installer Xcode (Apple) ou Android Studio (Google). Avec l'application **Expo Go** sur ton téléphone, tu scannes un QR code et l'app s'ouvre directement.

**TypeScript**
Du JavaScript auquel on ajoute des *types* : on précise par exemple qu'une variable contient un nombre et pas un texte. Si on se trompe, l'éditeur le signale avant même de lancer l'app. Les fichiers TypeScript finissent par `.ts`, ou `.tsx` quand ils contiennent de l'interface (des écrans, des boutons).

**Dépendance (ou paquet, ou bibliothèque)**
Du code écrit par d'autres, qu'on télécharge pour ne pas tout réécrire. Par exemple, `date-fns` sait déjà ajouter un mois à une date. La liste des dépendances du projet est dans `orbit/package.json`. Leur code téléchargé est rangé dans `orbit/node_modules/` : on n'y touche jamais.

**Terminal**
La fenêtre où l'on tape des commandes. Dans VS Code : menu *Terminal > New Terminal*. Chaque commande de cette doc se tape puis se valide avec Entrée.

**`cd orbit`**
« change directory » : on se place dans le dossier `orbit`. Toutes les commandes du projet doivent être lancées depuis ce dossier.

**`npx`**
Un programme qui lance un outil installé dans le projet. `npx expo …` veut dire « lance l'outil Expo avec telle option ».

**Route / écran**
Avec **Expo Router**, chaque fichier du dossier `orbit/src/app/` devient un écran de l'app. Par exemple, `index.tsx` est l'écran d'accueil. C'est ce qu'on appelle la « navigation par fichiers ».

**Git / commit**
Git garde l'historique du code. Un *commit* est une sauvegarde nommée de l'état du projet, à laquelle on peut revenir plus tard. C'est toi qui fais les commits ; Claude se contente de les proposer.

---

## 2. Ce qui a été fait

### 2.1 On a retiré le code d'exemple

Quand on crée un projet Expo, il arrive avec des écrans de démonstration : des onglets en bas de l'écran, une page « Explore », des logos, un thème sombre… Orbit n'utilise rien de tout ça. Le cahier des charges prévoit **pas de barre d'onglets** et **un thème clair uniquement**. Garder ce code aurait semé la confusion.

Fichiers supprimés :

| Ce qui a été supprimé | À quoi ça servait |
| --- | --- |
| `src/app/explore.tsx` | Un écran de démo « Explore » |
| `src/components/…` (tout le dossier) | Les onglets, des textes et boutons de démo, l'animation du logo Expo |
| `src/hooks/…` (tout le dossier) | La bascule automatique entre thème clair et sombre |
| `scripts/reset-project.js` | Un script d'Expo pour vider le projet de démo |
| Plusieurs images dans `assets/images/` | Logos React et Expo, icônes des onglets |

Rien n'est perdu : ces fichiers sont toujours dans l'historique Git.

**Gardés volontairement :**

- `src/app/index.tsx` : la maquette de l'accueil que tu avais commencée, avec des abonnements écrits à la main. Elle sera remplacée par les vraies données à l'étape 06.
- `src/constants/theme.ts` : le fichier des couleurs. Il sera réécrit à l'étape 01 (design system).

### 2.2 On a simplifié le fichier qui organise les écrans

`orbit/src/app/_layout.tsx` est un fichier spécial : il décide comment les écrans s'enchaînent. Le voici en entier, expliqué ligne par ligne :

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

- `import { Stack } from 'expo-router';`
  On va chercher l'outil `Stack` dans la bibliothèque `expo-router`. Une *stack* (pile) fonctionne comme une pile d'assiettes : chaque nouvel écran se pose par-dessus le précédent, et « retour » enlève celui du dessus. C'est la navigation classique d'une app mobile.

- `export default function RootLayout() { … }`
  On déclare une *fonction* nommée `RootLayout`. En React, une fonction qui renvoie de l'interface s'appelle un **composant**. `export default` signifie « c'est ce que ce fichier fournit à l'extérieur » : Expo Router vient le chercher tout seul.

- `return <Stack … />;`
  Le composant renvoie une `Stack`. La syntaxe `<Stack />` ressemble à du HTML : c'est du **JSX**, la façon d'écrire de l'interface en React.

- `screenOptions={{ headerShown: false }}`
  Une option donnée à la pile : on cache la barre de titre automatique en haut des écrans. Orbit dessine ses propres en-têtes, comme dans les maquettes.
  Les doubles accolades `{{ … }}` ne sont pas une faute de frappe. Les accolades extérieures disent « ici commence du JavaScript », les accolades intérieures entourent un objet (une liste de réglages `nom: valeur`).

### 2.3 On a forcé le thème clair

Dans `orbit/app.json`, le fichier de réglages général de l'app, on a remplacé :

```json
"userInterfaceStyle": "automatic"
```

par :

```json
"userInterfaceStyle": "light"
```

Ainsi, même si ton téléphone est en mode sombre, Orbit reste en clair.

### 2.4 On a installé les outils de la V1

Commande utilisée :

```bash
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage date-fns @react-native-community/datetimepicker
```

On utilise `npx expo install` plutôt que `npm install` : Expo choisit alors automatiquement des versions compatibles avec notre version d'Expo (SDK 58). Avec `npm install`, on risque d'installer une version trop récente qui ne fonctionne pas.

| Outil | Version | À quoi il servira |
| --- | --- | --- |
| `@supabase/supabase-js` | 2.118 | Parler à Supabase, la base de données en ligne qui stocke les comptes et les abonnements |
| `@react-native-async-storage/async-storage` | 2.2.0 | Garder des données sur le téléphone. Ici, retenir que l'utilisatrice est connectée, pour ne pas redemander le mot de passe à chaque ouverture |
| `date-fns` | 4.4 | Calculer et afficher des dates en français (« 12 nov. », « dans 3 jours ») |
| `@react-native-community/datetimepicker` | 9.2.1 | Le calendrier qui s'ouvre pour choisir la date du premier prélèvement |

### 2.5 On a préparé l'emplacement des clés Supabase

Pour se connecter à Supabase, l'app a besoin de deux informations : l'adresse du projet Supabase et une clé publique. On ne les écrit **pas** directement dans le code. On les met dans un fichier à part nommé `.env` (pour *environment*).

- `orbit/.env.example` : un modèle vide, avec les noms des deux variables. Ce fichier-là peut être sauvegardé dans Git.
- `orbit/.env` : le vrai fichier, avec tes valeurs. Il est listé dans `orbit/.gitignore`, la liste des fichiers que Git doit ignorer. Il ne sera donc jamais envoyé sur Internet par erreur.

Contenu de `.env.example` :

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Pourquoi ce préfixe `EXPO_PUBLIC_` ? Expo ne transmet à l'app que les variables qui commencent ainsi. C'est une règle d'Expo, pas un choix du projet.

Attention : ces valeurs finissent quand même dans l'app installée, et quelqu'un de motivé peut les lire. On n'y met donc que la clé **publique** de Supabase, jamais la clé secrète (`service_role`). La sécurité réelle viendra des règles de la base (étape 02).

### 2.6 On a installé le vérificateur de code

La première fois qu'on a lancé `npx expo lint`, Expo a installé **ESLint** et créé `orbit/eslint.config.js`. ESLint relit le code et signale les erreurs courantes ou les mauvaises habitudes, un peu comme un correcteur d'orthographe.

---

## 3. Mettre en place ton fichier `.env`

À faire une seule fois, dans le terminal :

```bash
cd orbit
cp .env.example .env
```

`cp` copie le modèle sous le nom `.env`. Tu rempliras les deux valeurs à l'étape 02, quand le projet Supabase sera créé.

---

## 4. Vérifier que tout fonctionne

Dans le terminal, depuis le dossier `orbit` :

| Commande | Ce qu'elle vérifie | Résultat attendu |
| --- | --- | --- |
| `npx tsc --noEmit` | Le vérificateur TypeScript relit tout le code à la recherche d'erreurs de type | Aucun message |
| `npx expo lint` | ESLint cherche les erreurs courantes | Aucun message d'erreur |
| `npx expo-doctor` | Expo vérifie que les versions installées sont compatibles | `20/20 checks passed` |
| `npx expo start` | Démarre l'app et affiche un QR code | Un QR code dans le terminal |

Pour voir l'app sur ton téléphone :

1. Installe **Expo Go** depuis l'App Store ou le Play Store.
2. Lance `npx expo start`.
3. iPhone : scanne le QR code avec l'appareil photo. Android : scanne-le depuis Expo Go.
4. Tu dois voir la maquette de l'accueil, en clair, sans onglets en bas.

Pour arrêter l'app dans le terminal : `Ctrl + C`.

---

## 5. Ce qui reste à surveiller

- **Pas encore testé sur un vrai téléphone.** Claude a vérifié que l'app se construit pour iPhone et Android (commande `npx expo export`), mais ne peut pas ouvrir Expo Go. Fais le test de la section 4.
- **Des outils du modèle Expo restent installés** sans servir à la V1 (`@expo/ui`, `expo-glass-effect`, `expo-web-browser`, `expo-device`, `react-native-web`, `react-dom`). Ils ne gênent pas. On pourra les retirer plus tard.
- **`npm audit` signale 10 failles connues** dans des outils utilisés indirectement. La commande de correction automatique risquerait d'installer des versions incompatibles avec Expo, donc on ne la lance pas. C'est fréquent sur un projet neuf et sans danger pour un TP.

---

## Pour aller plus loin

- Variables d'environnement avec Expo : https://docs.expo.dev/guides/environment-variables/
- Bibliothèques disponibles dans Expo SDK 58 : https://docs.expo.dev/versions/v58.0.0/
- Supabase avec Expo : https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native
- Navigation avec Expo Router : https://docs.expo.dev/router/introduction/
