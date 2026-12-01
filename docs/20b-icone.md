# Étape 20b — L'icône de l'app

## En une phrase

L'icône d'Orbit sur l'écran d'accueil du téléphone n'est plus le « A » du modèle Expo, mais le logo du splash (F12) : l'anneau, le point central et la planète vert lime, sur le fond du thème. Sur iPhone, une version claire et une version sombre ; sur Android, une icône adaptative et une version monochrome.

---

## 1. Les notions à connaître

Déjà vus : `app.json` et les plugins de configuration (doc 00, guide 3.3), le build de développement et `prebuild` (doc 15), le splash natif (doc 20).

**Icône de l'app**
L'image qu'on touche sur l'écran d'accueil pour ouvrir l'app. Elle n'est pas dans le code JavaScript : elle est **gravée dans l'app au moment du build**. Metro ne peut pas la changer ; il faut refaire un build.

**PNG**
Un format d'image fait de pixels, qui peut avoir des zones transparentes. Le système du téléphone a besoin de PNG pour l'icône, pas de SVG.

**SVG**
Un dessin décrit par des formes (« un cercle de rayon 34 au centre »), et non par des pixels. On peut l'agrandir sans flou. Le logo d'Orbit est écrit en SVG dans `animated-splash.tsx`.

**Masque**
La forme que le système découpe dans l'icône : un carré aux coins arrondis sur iPhone, un cercle, un carré arrondi ou une goutte sur Android, selon la marque du téléphone. On fournit un carré ; le système coupe.

**Icône adaptative (Android)**
Depuis Android 8, l'icône est faite de **deux couches** : un fond et un premier plan (le logo). Le téléphone les superpose, puis applique son masque. Il peut aussi faire bouger le premier plan (effet de profondeur). Analogie : un autocollant (le logo) posé sur une carte de couleur (le fond), que chaque marque découpe avec son propre emporte-pièce.

**Zone de sécurité**
La partie centrale d'une icône adaptative qu'aucun masque ne coupe jamais. Le logo doit tenir dedans.

**Icône monochrome (Android 13 et plus)**
Une version du logo en une seule couleur, sur fond transparent. Quand on active les « icônes à thème » dans les réglages d'Android, le téléphone la colore aux teintes du fond d'écran.

**Icon Composer et le format `.icon`**
Icon Composer est une app d'Apple qui fabrique des icônes en couches pour l'effet « verre » des iOS récents. Elle enregistre un dossier `.icon`. Le modèle Expo en avait un : `assets/expo.icon`.

---

## 2. Les réglages de l'icône, un par un

D'après la doc d'Expo SDK 58 (référence de `app.json` et guide « Splash screen and app icon ») et le code d'Expo installé (`@expo/prebuild-config`).

### 2.1 `icon` (général)

« Local path or remote URL to an image to use for your app's icon. » Expo recommande un PNG de **1024 × 1024**. C'est l'icône par défaut : chaque système prend la sienne (`ios.icon`, `android.adaptiveIcon`) si elle existe, sinon celle-ci.

Chez Orbit, iOS a la sienne. Sur Android, le code d'Expo s'en sert pour l'icône « ancienne manière », celle des téléphones sous Android 7, sans icône adaptative (le plus vieil Android qu'accepte Orbit).

### 2.2 `ios.icon` : trois formes possibles

1. **Un PNG** : une seule icône. Doc : « Make sure the icon fills the whole square, with no rounded corners or other transparent pixels. » iOS arrondit les coins lui-même.
2. **Un objet `{ light, dark, tinted }`** : trois PNG, un par apparence de l'écran d'accueil (depuis iOS 18). `light` est l'icône normale ; `dark` s'affiche quand l'utilisateur choisit des icônes sombres ; `tinted` quand il choisit des icônes teintées.
3. **Un dossier `.icon`** fait avec Icon Composer (depuis le SDK 54). Doc : « Adding support for dark mode is handled in Icon Composer, so you do not need to provide variants when using this approach. »

**Notre choix : la forme 2, avec `light` et `dark`.**

Pourquoi pas le `.icon` du modèle ? Il se fabrique dans l'app Icon Composer, à la souris. La doc d'Expo dit d'utiliser le dossier qu'elle produit ; elle ne décrit pas comment l'écrire à la main, et je n'ai pas trouvé de description officielle de son contenu. Écrire ce fichier à l'aveugle, c'est deviner. Les PNG, eux, sont décrits par la doc, et on peut les fabriquer à partir du SVG du splash.

Pourquoi pas `tinted` ? Tu ne l'as pas demandé. Sans lui, c'est iOS qui décide de l'icône teintée ; je ne l'ai pas vérifié.

### 2.3 `android.adaptiveIcon` : les couches

| Réglage | Rôle | Chez Orbit |
| --- | --- | --- |
| `foregroundImage` | le premier plan : le logo, sur fond transparent | `android-icon-foreground.png` |
| `backgroundColor` | le fond, une couleur unie (blanc par défaut) | `#f5f3ee`, le fond clair du thème |
| `backgroundImage` | un fond en image ; il remplace `backgroundColor` | retiré : un fond uni suffit |
| `monochromeImage` | la version d'une couleur pour les icônes à thème (Android 13 et plus) | `android-icon-monochrome.png` |

**Pas d'icône sombre sur Android.** La doc d'Expo ne propose aucune variante sombre pour Android, et la doc d'Android sur les icônes adaptatives n'en parle pas. La seule adaptation au thème est l'icône monochrome.

---

## 3. Ce qui a été fait

### 3.1 Les images

Toutes font 1024 × 1024 et reprennent le logo de `orbit/src/components/animated-splash.tsx` : anneau de rayon 34 et d'épaisseur 3,5, point central de rayon 8, planète en (74, 26), dessinés sur une grille de 100 × 100.

| Fichier | Contenu | Couleurs (`theme.ts`) |
| --- | --- | --- |
| `assets/images/icon.png` | logo sur fond clair, sans transparence | fond `surface` clair `#f5f3ee`, anneau `ink` `#14152b`, planète `lime` `#bfe36b` |
| `assets/images/icon-dark.png` | logo sur fond sombre, sans transparence | fond `surface` sombre `#0f1014`, anneau `ink` `#f2f1ec`, planète `lime` |
| `assets/images/android-icon-foreground.png` | logo clair seul, fond transparent | comme `icon.png`, sans le fond |
| `assets/images/android-icon-monochrome.png` | logo blanc, fond transparent | une seule couleur : Android la remplace |
| `assets/images/favicon.png` | `icon.png` réduit à 48 × 48 | icône de l'onglet du navigateur, si l'app tourne un jour en version web |

**La taille du logo sur Android.** Doc Android : « Size all layers to 108x108 dp ». Le logo doit faire au moins 48 × 48 dp et « must not exceed 66x66 dp, because the inner 66x66 dp of the icon appears within the masked viewport ». Le lanceur n'affiche que les 72 dp du centre ; le reste sert aux effets de mouvement.

Sur une image de 1024 pixels, 1 dp vaut 1024 ÷ 108 ≈ 9,5 pixels. Le logo du splash occupe 71,5 unités sur sa grille de 100 (anneau et planète compris). On dessine la grille sur 663 pixels : le logo mesure 71,5 × 6,63 ≈ **474 pixels, soit 50 dp**. C'est entre 48 et 66 : aucune marque ne le coupe.

Premier essai à 600 pixels (63 dp) : permis, mais le logo remplissait 88 % de l'icône visible, collé au bord du cercle. À 50 dp, il en remplit 69 %, avec de l'air autour de la planète. Vérifié en simulant le découpage (les 72 dp du centre, en cercle et en carré arrondi).

**La taille du logo sur iPhone.** iOS montre toute l'image. Le logo y est dessiné sur 840 pixels (600 pixels de logo, 58 % de l'icône), pour qu'il ait à peu près la même place que sur Android.

**La planète.** Dans le logo, elle a un contour de la couleur du fond, qui la détache de l'anneau. Sur un fond uni, ce contour se confond avec le fond : on voit une petite coupure dans l'anneau. Dans la version monochrome, il n'y a pas de fond ; la coupure est faite en effaçant l'anneau autour de la planète (un « masque » SVG).

**Comment les PNG ont été faits.** Chaque SVG a été ouvert dans Chrome sans fenêtre (`--headless --screenshot`), sur une page de 1024 × 1024 au fond transparent. Chrome est déjà sur le Mac et sert au script des PDF : aucune dépendance ajoutée. `sips`, l'outil d'images de macOS, a vérifié les tailles, la transparence et réduit le favicon.

### 3.2 `orbit/app.json`

```json
"icon": "./assets/images/icon.png",
...
"ios": {
  "icon": {
    "light": "./assets/images/icon.png",
    "dark": "./assets/images/icon-dark.png"
  },
  ...
},
"android": {
  "adaptiveIcon": {
    "backgroundColor": "#f5f3ee",
    "foregroundImage": "./assets/images/android-icon-foreground.png",
    "monochromeImage": "./assets/images/android-icon-monochrome.png"
  },
  ...
}
```

- `"icon"` garde son chemin : seule l'image a changé.
- `"ios": { "icon": { … } }` : les accolades `{ }` font un **objet**, une petite fiche à plusieurs lignes, ici « clair » et « sombre ». Avant, c'était une simple chaîne qui menait au dossier `.icon`.
- `"backgroundColor": "#f5f3ee"` : une couleur écrite en hexadécimal. C'est l'exception à la règle « aucune couleur hors `theme.ts` » : `app.json` est lu au build, avant le code de l'app, et ne peut pas lire `theme.ts`. Le splash fait déjà pareil.
- La ligne `backgroundImage` est retirée.

**Au build.** Expo lit ces réglages et fabrique les fichiers natifs : sur iOS, un dossier `AppIcon.appiconset` avec l'icône claire et une icône marquée `"appearance": "dark"` ; sur Android, les couches `ic_launcher_foreground`, `ic_launcher_monochrome` et la couleur `iconBackground` (vérifié dans `ios/` et `android/` après `prebuild`).

### 3.3 Images du modèle supprimées

- `assets/expo.icon/` (le dossier Icon Composer avec le symbole Expo) ;
- `assets/images/android-icon-background.png` (la grille bleue du fond Android).

Les autres images du modèle (`icon.png`, `android-icon-foreground.png`, `android-icon-monochrome.png`, `favicon.png`) gardent leur nom ; leur contenu est remplacé.

---

## 4. Voir la nouvelle icône

L'icône est un **réglage natif** : il faut `prebuild` (qui relit `app.json`) puis un build. Depuis `orbit/`.

**Simulateur iOS**

```bash
npx expo prebuild --platform ios --clean
npx expo run:ios
```

**Émulateur Android**

```bash
npx expo prebuild --platform android --clean
npx expo run:android
```

**iPhone 13** (branché au Mac, déverrouillé)

```bash
npx expo prebuild --platform ios --clean
npx expo run:ios --device
```

puis choisis l'iPhone dans la liste. Pour une app qui marche sans Metro : `npx expo run:ios --configuration Release --device` (doc 18, 8.3).

`--clean` efface `ios/` ou `android/` avant de les refaire : ces dossiers sont ignorés par git et entièrement fabriqués à partir de `app.json`.

**Voir l'icône sombre sur l'iPhone** : appui long sur un endroit vide de l'écran d'accueil > **Modifier** > **Personnaliser** > **Sombre**.

**Voir l'icône monochrome sur Android 13 et plus** : appui long sur le fond d'écran > **Fond d'écran et style** > **Icônes à thème** (le libellé varie selon la marque).

**Expo Go** affiche l'icône d'Expo Go, jamais celle d'Orbit : il faut un build.

### Si l'ancienne icône reste affichée

Le téléphone garde les icônes en mémoire. Ce qui suit n'est pas dans la doc d'Expo sur les icônes ; ce sont les gestes habituels.

1. **Supprime l'app**, puis refais `run:ios` ou `run:android`. iPhone et simulateur iOS : appui long sur l'icône > **Supprimer l'app**. Android : appui long > **Désinstaller**, ou `adb uninstall com.itsenoraaa.orbit`.
2. **Redémarre** le simulateur (menu Device > Restart), l'émulateur ou le téléphone.
3. Vérifie que `prebuild` a bien été lancé : sans lui, `run:ios` réutilise l'ancien dossier `ios/` et ne relit pas `app.json` (doc 16, 6.1).

---

## 5. Vérifier que ça marche

### 5.1 Ce que j'ai vérifié (1er déc.)

| Vérification | Résultat |
| --- | --- |
| `prebuild --clean`, iOS et Android | réussi ; `AppIcon.appiconset` contient l'icône claire et l'icône sombre ; `android/` contient les couches, le monochrome et la couleur `iconBackground` `#f5f3ee` ; plus aucune trace de `expo.icon` |
| Build de développement sur le simulateur iPhone 18 Pro (iOS 27) | réussi ; l'app compilée contient `AppIcon` en clair et en `UIAppearanceDark` (lu avec `xcrun assetutil`) ; l'icône 60 × 60 générée est le logo d'Orbit |
| Icônes Android générées (`mipmap-xxxhdpi`) | logo d'Orbit, carré et rond |
| `tsc`, lint, tests | passent (rien n'a changé dans `src/`) |

**Pas vu par moi** : l'icône sur l'écran d'accueil du simulateur (elle est sur une autre page que celle affichée, et je ne touche pas le simulateur), l'icône sombre, l'émulateur Android et l'iPhone.

### 5.2 Ce que tu dois regarder

1. **Simulateur iOS** : glisse vers la gauche sur l'écran d'accueil jusqu'à « orbit ». **Attendu** : le logo sur fond crème, coins arrondis par iOS. Puis Personnaliser > Sombre : **attendu**, le logo clair sur fond presque noir.
2. **Émulateur Android** (après `prebuild` et `run:android`) : tiroir d'apps. **Attendu** : le logo entier dans le cercle, planète comprise. Avec les icônes à thème : le logo d'une couleur, coupure autour de la planète visible.
3. **iPhone 13** : pareil que le simulateur.

---

## 6. Ce qui reste à surveiller

- **Pas d'effet « verre » d'iOS** : seul un dossier `.icon` fait avec Icon Composer le donne. Si tu le veux plus tard, ouvre Icon Composer (livré avec Xcode), dépose le logo en SVG, règle clair et sombre, enregistre dans `assets/`, et remets `"icon": "./assets/orbit.icon"` dans `ios`.
- **Pas de variante teintée** sur iPhone (`tinted`).
- **Pas d'icône sombre sur Android** : le système ne le prévoit pas.
- **Le favicon** ne sert qu'à une version web, qu'Orbit n'a pas.

---

## Pour aller plus loin

- Expo, icône et splash : https://docs.expo.dev/develop/user-interface/app-icons/
- Expo, référence de `app.json` (SDK 58), clés `icon`, `ios.icon`, `android.adaptiveIcon` : https://docs.expo.dev/versions/v58.0.0/config/app/
- Android, icônes adaptatives (taille des couches, zone de sécurité, monochrome) : https://developer.android.com/develop/ui/views/launch/icon_design_adaptive
