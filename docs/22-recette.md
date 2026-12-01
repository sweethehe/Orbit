# Étape 22 — Build installable et recette finale

## En une phrase

Orbit devient un **fichier installable** sur n'importe quel téléphone Android (un APK), l'iPhone 13 est préparé pour la démo, et une **liste à cocher** permet de tout retester en une seule session, appareil par appareil (exigences « Build compilé et installable » et « Règles d'accès testées avec 2 comptes » de la checklist).

---

## 1. Les notions à connaître

Déjà vus : build de développement et `prebuild` (doc 15), build Release (doc 18, 8.2 et 8.3), `.env` et clé publique (doc 02), RLS (doc 05), Maestro (doc 19).

**APK**
Le fichier d'installation d'une app Android, comme un `.exe` sur Windows ou un `.dmg` sur Mac. On l'envoie sur le téléphone, on le touche, l'app s'installe. Sans passer par le Play Store.

**Signature**
Chaque app Android est « signée » avec une clé : une sorte de cachet de cire. Le téléphone refuse une app non signée, et refuse une mise à jour signée par un autre cachet. Notre APK est signé avec la **clé de débogage** que fournit le modèle React Native : elle suffit pour installer l'app à la main, pas pour le Play Store.

**Architecture (ABI)**
Le type de processeur d'un téléphone : `arm64-v8a` pour presque tous les téléphones récents, `armeabi-v7a` pour les anciens, `x86` et `x86_64` pour les émulateurs. Le code natif doit être compilé pour chacun.

**EAS Build**
Le service en ligne d'Expo qui fabrique l'app sur ses serveurs, au lieu du Mac. Il demande un compte Expo.

**Profil d'approvisionnement (iPhone)**
Un fichier d'Apple qui dit : « cette app, signée par cette personne, a le droit de tourner sur cet iPhone ». Xcode le fabrique au moment du build. Avec un compte Apple gratuit, il ne vit que 7 jours.

**Recette**
Le dernier passage de tests, à la main, comme le ferait un utilisateur, avant de livrer.

---

## 2. Android : APK local ou EAS Build ?

| | APK local (`npx expo run:android --variant release`) | EAS Build |
| --- | --- | --- |
| Compte à créer | aucun | un compte Expo, `eas-cli`, `eas login` |
| Fichier à ajouter | aucun | `eas.json` (profil avec `"buildType": "apk"`) |
| Où ça se fabrique | sur ton Mac (Java et le SDK Android, déjà installés à l'étape 18) | sur les serveurs d'Expo |
| Clés Supabase | lues dans `orbit/.env`, sur le Mac | `.env` est ignoré par git, donc **pas envoyé** : il faut redéclarer les variables dans `eas.json` ou sur le site d'Expo |
| Signature | clé de débogage du modèle | clé fabriquée et gardée par Expo |
| Installable sur un autre téléphone | oui | oui |
| Play Store | non | possible (avec un compte Google Play payant) |

**Choix : l'APK local.** Il donne un fichier installable sans compte, sans fichier de plus, et sans recopier les clés ailleurs. Il a déjà marché à l'étape 18. Le Play Store n'est pas demandé.

Ce que disent les sources :

- Expo CLI : « You can compile the Android app for production by running: `npx expo run:android --variant release` », et ce build « is not automatically code-signed for submission to the Google Play Store ». Pas pour le Store, donc ; mais rien n'empêche de l'installer à la main.
- La doc « Build APKs » d'Expo concerne EAS : un profil avec `"android": { "buildType": "apk" }`, puis `eas build -p android --profile preview`.
- Variables d'environnement : Expo CLI remplace chaque `process.env.EXPO_PUBLIC_…` par sa valeur de `.env` **au moment du build** ; un build Release lit `.env`. EAS, lui, n'envoie pas les fichiers listés dans `.gitignore` : `.env` n'arriverait pas sur ses serveurs.
- **Toutes les architectures** : la doc ne le dit pas. Le code d'Expo CLI (`resolveGradlePropsAsync.js`) ne limite à l'architecture du téléphone branché que les builds de **débogage** ; un build Release les compile toutes. Vérifié dans l'APK : `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`.

**La clé dans l'APK.** L'APK contient l'adresse du projet Supabase et la **clé publique** (`sb_publishable_…`). C'est voulu : toute app Supabase l'embarque, et ce sont les règles RLS qui protègent les données (doc 05). La **clé secrète** n'est que dans l'Edge Function, sur le serveur (doc 17). Vérifié dans l'APK (partie 3.3).

---

## 3. Ce qui a été fait

### 3.1 Les versions des paquets : `orbit/package.json`

`npx expo-doctor` échouait : 17 paquets avaient une version un peu en retard sur celle que le SDK 58 attend (par exemple `expo` 58.0.20 au lieu de 58.1, `react-native` 0.88.0 au lieu de 0.88.1). Ce sont des corrections de bugs, à l'intérieur du SDK 58.

La commande conseillée par `expo-doctor` les a alignées :

```bash
npx expo install --fix
```

Elle a aussi ajouté `"expo-image"` et `"expo-status-bar"` à la liste `plugins` de `app.json` : leurs nouvelles versions ont un réglage de build. Ensuite : `expo-doctor` 20 vérifications sur 20, `tsc`, lint et les 161 tests passent.

**Conséquence** : du code natif a changé. Tout build installé avant le 1er décembre (simulateur, émulateur, iPhone) est à refaire, avec `prebuild --clean`.

### 3.2 Le dossier `android/` régénéré

Il datait d'avant le splash de l'étape 20 (fond bleu du modèle). `npx expo prebuild --platform android --clean` l'a refait à partir de `app.json` : splash crème et sombre, nouvelle icône (doc 20b).

### 3.3 L'APK

```bash
npx expo run:android --variant release --no-install --no-bundler
```

- `--variant release` : un build Release, qui embarque le code JavaScript (pas besoin de Metro).
- `--no-install` : fabrique le fichier sans l'installer sur un émulateur.
- `--no-bundler` : ne lance pas Metro, inutile ici.

Résultat du 1er déc. : `BUILD SUCCESSFUL in 10m 13s`. Le fichier :

```
orbit/android/app/build/outputs/apk/release/app-release.apk   (106 Mo)
```

À la fin, Expo CLI affiche `CommandError: adb: device 'emulator-5554' not found` : il essaie d'ouvrir l'app sur un émulateur éteint. Le fichier est déjà fabriqué ; l'erreur ne le touche pas.

Contrôles faits sur l'APK :

- architectures : `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64` (liste du dossier `lib/` de l'APK) ;
- clés : le code JavaScript de l'app (`assets/index.android.bundle`) contient l'adresse du projet et la clé publique. Le texte `sb_secret` y apparaît une fois : c'est la ligne de `supabase-js` `key.startsWith('sb_publishable_') || key.startsWith('sb_secret_')`, qui reconnaît le type d'une clé à son début. Ce n'est pas une clé, et `orbit/.env` n'en contient aucune.

### 3.4 Les vérifications automatiques

| Commande | Résultat (1er déc.) |
| --- | --- |
| `npm test` | 161 tests passent |
| `npx tsc --noEmit` | aucune erreur |
| `npx expo lint` | aucune erreur |
| `npx expo-doctor` | 20/20, après `expo install --fix` |
| `seed-demo.sql` | contient `ton.email@exemple.com` |
| `.env` | ignoré par `orbit/.gitignore`, jamais suivi par git (`git log -- orbit/.env` vide) |
| Test à deux comptes (`node --env-file=.env supabase/tests/delete-account-test.mjs`) | 7 vérifications conformes ; le projet Supabase répond |

---

## 4. Envoyer l'APK sur un autre téléphone Android

Le fichier : `orbit/android/app/build/outputs/apk/release/app-release.apk`.

**Méthode simple : Google Drive.**

1. Copie le fichier sur ton Drive (glisser-déposer sur drive.google.com). Il est trop gros pour un e-mail.
2. Sur le téléphone Android, ouvre l'app Drive, touche le fichier, puis **Installer**.
3. La première fois, Android demande d'autoriser l'installation depuis Drive : **Paramètres** > autoriser **Installer des applis inconnues** pour Drive, puis reviens en arrière.
4. Play Protect peut avertir que l'app est inconnue : **Plus de détails** > **Installer quand même**. C'est normal pour une app hors Play Store.

Les libellés exacts varient selon la marque et la version d'Android (ces étapes ne viennent pas de la doc d'Expo, qui cite seulement « un lien de téléchargement » ou `adb install`).

**Méthode par câble** (si le téléphone a les options pour les développeurs et le débogage USB activés) : branche-le au Mac, puis depuis `orbit/` :

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

`-r` remplace l'app si elle est déjà installée.

**Note le modèle du téléphone** (Paramètres > À propos du téléphone) : il va dans le README et la roadmap.

---

## 5. iPhone : ce qu'exige l'installation sans compte payant

Ce que dit Apple (page « Developer account overview ») :

- un compte Apple gratuit suffit pour installer **sa propre app sur son propre iPhone** depuis Xcode ; Xcode l'appelle « Personal Team » ;
- « Provisioning profiles that enable apps to be installed on a device will expire 7 days from issuance. You'll need to rebuild and reinstall your app to your device after expiration. » ;
- 3 appareils au plus, 3 apps par appareil, 10 identifiants d'app, chacun valable 7 jours ;
- pour **distribuer** une app à d'autres iPhone (TestFlight, ad hoc), il faut le programme payant. Expo le confirme pour l'ad hoc : « This method requires a paid Apple Developer account ».

**Chez toi** : le profil d'Orbit sur ton Mac (équipe à ton nom, Personal Team) avait été créé le 25 nov. à 21 h 14 et expirait le 2 déc. à 21 h 14. Il a été renouvelé le 1er déc. (5.1) : **valable jusqu'au 8 déc. à 10 h 10**. Passé cette heure, Orbit ne s'ouvre plus sur l'iPhone jusqu'à ce qu'on la réinstalle avec un profil neuf.

**Conséquence** : pas de fichier iOS à donner à quelqu'un d'autre. Le build « installable sur un autre téléphone » est l'APK Android ; la démo iOS se fait sur ton iPhone 13, avec un build Release fait depuis le Mac.

### 5.1 Préparer l'iPhone 13 pour la démo

Déjà fait depuis l'étape 15 : le mode développeur (Expo : Réglages > Confidentialité et sécurité > Mode développeur, activer, **Redémarrer**, puis **Activer** et code de l'iPhone) et la confiance dans le Mac.

1. Branche l'iPhone au Mac, déverrouille-le.
2. Depuis `orbit/` (les versions ont changé, il faut refaire les dossiers natifs) :

```bash
npx expo prebuild --platform ios --clean
npx expo run:ios --configuration Release --device
```

3. Choisis l'iPhone 13 dans la liste. L'app se compile et s'installe.
4. **La première fois avec un nouveau certificat**, l'ouverture est refusée : le terminal affiche `Unable to launch com.its-enoraaa.orbit because it has an invalid code signature, inadequate entitlements or its profile has not been explicitly trusted by the user`, et l'iPhone, en touchant l'icône, « Développeur non approuvé ». Sur l'iPhone : Réglages > Général > **VPN et gestion de l'appareil** > sous « App de développeur », ton compte `Apple Development: …` > **Faire confiance à …** > **Faire confiance**. Puis touche l'icône d'Orbit. (Chemin habituel d'iOS ; il n'était pas dans les docs lues.)

**Renouveler l'autorisation de 7 jours.** `npx expo run:ios` **réutilise** le profil tant qu'il existe sur le Mac, même s'il expire le lendemain, et il ne sait pas en créer un neuf : Xcode répond `No profiles for 'com.its-enoraaa.orbit' were found … pass -allowProvisioningUpdates to xcodebuild` (vu le 1er déc.). Pour repartir sur 7 jours, depuis `orbit/`, iPhone branché et déverrouillé :

```bash
IPHONE=$(xcrun devicectl list devices | grep 'iPhone 13' | grep -oE '[0-9A-F]{8}-[0-9A-F]{16}')
rm ~/Library/Developer/Xcode/UserData/Provisioning\ Profiles/*.mobileprovision
cd ios
xcodebuild -workspace orbit.xcworkspace -scheme orbit -configuration Release -destination "id=$IPHONE" -allowProvisioningUpdates build
xcrun devicectl device install app --device "$IPHONE" ~/Library/Developer/Xcode/DerivedData/orbit-*/Build/Products/Release-iphoneos/orbit.app
cd ..
```

- `IPHONE=$(…)` : range dans `IPHONE` l'identifiant de l'iPhone 13, lu dans la liste des appareils (`devicectl list devices`, colonne Model).
- `rm …mobileprovision` : efface les profils gardés par Xcode sur le Mac (ils se recréent).
- `xcodebuild … -allowProvisioningUpdates` : compile l'app en Release et autorise Xcode à demander un profil neuf à Apple, avec le compte Apple connecté dans Xcode.
- `devicectl device install app` : installe l'app compilée sur l'iPhone.

Le 1er déc., à 10 h 10 : nouveau profil valable jusqu'au **8 déc. à 10 h 10**. Développeur approuvé sur l'iPhone ensuite : Orbit s'ouvre, sans Metro.

5. Refais-le **la veille ou le matin de la démo**, pour avoir 7 jours devant toi.

**Piège rencontré le 1er déc.** Le build s'est arrêté sur `(3 failures)`, avec dans `orbit/.expo/xcodebuild.log` : `error: file '…/ExpoModulesCore-Swift.h' has been modified since the module file '…pcm' was built`. Xcode garde un **cache de build** (le dossier `DerivedData`) pour aller plus vite. Après la mise à jour des paquets (3.1), il a voulu réutiliser des morceaux compilés avec l'ancien `ExpoModulesCore`. Le cache ne contient que des fichiers recalculables : on le vide, puis on relance.

```bash
rm -rf ~/Library/Developer/Xcode/DerivedData/orbit-*
npx expo run:ios --configuration Release --device
```

Le build suivant recompile tout (une dizaine de minutes). Quand `run:ios` échoue, le vrai message est dans `orbit/.expo/xcodebuild.log` : cherche les lignes qui contiennent `error:`. La fin affichée dans le terminal ne donne souvent que la liste des étapes en échec.

---

## 6. La recette

Une seule session, appareil par appareil. Compte de démo sur l'iPhone, un **deuxième compte** sur le téléphone Android. Note la date du jour : les résultats attendus des cas limites en dépendent.

### 6.1 iPhone 13 (build Release, compte de démo)

**Installation**

- [ ] Icône : le logo d'Orbit sur fond crème ; Personnaliser > Sombre : logo clair sur fond presque noir (doc 20b)
- [ ] Splash : logo, planète qui tourne, sortie en fondu vers 3,4 s, en clair et en sombre

**Parcours complet** (avec un compte neuf, puis supprimé à la fin, ou avec le compte de démo vidé)

- [ ] Inscription : « Créer un compte », erreurs sous les champs (mots de passe différents, e-mail invalide)
- [ ] Présentation : 5 écrans, points, « Passer », écran 4 « Activer les rappels », écran 5 « Activer Face ID », « C'est parti »
- [ ] Accueil vide : « Rien en orbite pour l'instant » ; « Essayer avec des exemples » : 7 abonnements, tags, total
- [ ] Ajout d'un abonnement : toast « … ajouté · prochain prélèvement le … » avec « Annuler »
- [ ] Ajout d'un essai gratuit : badge « Essai », « X jours d'essai restants », toast « Essai … ajouté · gratuit jusqu'au … », total inchangé
- [ ] Filtre par tag : liste filtrée, total inchangé ; « Tous » retire le filtre
- [ ] Recherche « disn » : Disney+ ; texte sans résultat : « Aucun abonnement pour “ … ” » et « Effacer la recherche »
- [ ] Tags : appui long, renommer, changer la couleur
- [ ] Détail : prochain prélèvement, « J-X », coût annuel, part du budget, 3 échéances, rappels, « Gérer ou résilier » (si lien)
- [ ] Modification : « Modifier l'abonnement », toast « … modifié »
- [ ] Pause par glissement à droite : ligne sous « Abonnements en pause », toast « … en pause · X € économisés par mois », « Tu économises … »
- [ ] Suppression par glissement à gauche : « Supprimer … ? », toast « … supprimé d'Orbit » ; « Annuler » : la ligne revient
- [ ] Statistiques : Mois / Année, anneau par tag, calendrier, « Le plus cher », « Tes économies »
- [ ] Profil : thème Auto / Clair / Sombre appliqué tout de suite ; budget : barre et « X % de ton budget de … »
- [ ] Rappels : interrupteur, trois moments ; une notification de test à 9 h 00 le jour d'un rappel (ou déjà vu à l'étape 15)
- [ ] Verrouillage : Face ID activé, app fermée puis rouverte : « Orbit est verrouillé », Face ID se lance seul
- [ ] Déconnexion : retour sur Connexion

**Cas limites**

- [ ] Abonnement du 31 : mensuel, premier prélèvement le 31 août 2026 ; en décembre, le détail montre 31 déc., 31 janv., 28 févr.
- [ ] Prélèvement aujourd'hui : premier prélèvement à la date du jour : badge « Aujourd'hui », détail « Aujourd'hui »
- [ ] Fin d'essai : essai qui finit demain : badge « Fin demain », exclu du total ; qui finit aujourd'hui : badge « Fin aujourd'hui », compté dans le total
- [ ] Tag supprimé : confirmation avec le nombre d'abonnements ; ils restent, sans tag (« Sans tag » dans les statistiques)
- [ ] Liste vide : Profil > « Vider la liste » : état vide de l'accueil et des statistiques
- [ ] Favicon introuvable : site `domaine-inexistant-orbit.fr` : l'initiale sur la couleur du tag
- [ ] Hors connexion : mode avion (et Wi-Fi gris) : « Pas de connexion », « Réessayer » ; action pendant la coupure : toast « Pas de connexion · Rien n'a été enregistré… » ; retour du réseau : rechargement seul
- [ ] Deux comptes (RLS) : voir 6.2

**Accessibilité** (doc 21)

- [ ] VoiceOver, manipulations 1 à 11 de la doc 21, partie 9.3
- [ ] Texte agrandi, points 1 à 10 de la doc 21, partie 9.4, à la plus grande taille standard puis au maximum
- [ ] « Réduire les animations » activé, Orbit fermée et rouverte : fondus, planète du splash immobile, écran 3 de la présentation fixe, écran verrouillé immobile (doc 21, fin de 10.2)
- [ ] Chaque écran en clair et en sombre, comparé à la maquette

**Fin**

- [ ] Compte de test supprimé (Profil > « Supprimer mon compte ») : Connexion affiche « Ton compte a été supprimé. »

### 6.2 L'autre téléphone Android (APK, deuxième compte)

- [x] APK installé (partie 4) ; modèle : Xiaomi Note 18 ; l'app s'ouvre (1er déc.)
- [ ] Icône : logo entier dans la forme du téléphone, planète comprise
- [ ] Ouverture sans Metro, splash puis Connexion
- [ ] Inscription d'un deuxième compte ; aucun abonnement du compte de démo visible (RLS)
- [ ] Ajout d'un abonnement « Test RLS » sur ce compte ; sur l'iPhone (compte de démo), il n'apparaît pas, même après avoir tiré pour recharger
- [ ] Parcours court : exemples, pause, suppression et « Annuler », statistiques, thème sombre
- [ ] Empreinte : présentation écran 5 (« Activer… »), puis verrouillage au retour après 30 s ; sans empreinte enregistrée : « Configure une empreinte dans les réglages du téléphone. »
- [ ] Fluidité : liste, glissements, feuilles, présentation sans saccade visible
- [ ] « Supprimer les animations » activé (Paramètres > Accessibilité > Couleur et mouvement), Orbit rouverte : fondus
- [ ] Fin : deuxième compte supprimé

### 6.3 Émulateur Android (build de développement à refaire)

```bash
npx expo prebuild --platform android --clean
npx expo run:android
```

**Piège rencontré le 1er déc.** `run:android` a compilé et installé l'app, puis s'est arrêté sur `CommandError: Activity not started, unable to resolve Intent { act=android.intent.action.VIEW dat=orbit:///... }`. L'émulateur venait de démarrer et n'avait pas encore été **déverrouillé** (Android : `RUNNING_LOCKED`). Il a un code depuis l'étape 16. Après un démarrage, tant que le code n'a pas été saisi une fois, Android ne lance aucune app qui n'est pas prévue pour ce mode : ni Orbit, ni Expo Go ; seulement les apps système. Le message parle d'activité introuvable, mais ni le code ni le build ne sont en cause. Solution : déverrouiller l'émulateur, puis relancer `npx expo run:android`.

- [ ] TalkBack, manipulations 1 à 11 de la doc 21, partie 9.3
- [ ] Texte agrandi au maximum, doc 21, partie 9.4
- [ ] Les deux revérifications de l'étape 17b : aucun liseré rouge ou vert autour des lignes, en clair et en sombre ; texte « sans empreinte »
- [ ] Scénario Maestro (Expo Go fermé avant), commande de la doc 19, partie 7

### 6.4 Simulateur iOS (build de développement, refait le 1er déc.)

- [ ] Les 17 animations de la doc 21, partie 10.2 (vues en démo 1 à 7, le reste 8 à 14, micro-animations 15 à 17)
- [ ] Scénario Maestro, commande de la doc 19, partie 7

Quand tout est coché : dis-moi ce qui passe et ce qui échoue ; je cocherai les cases des étapes 20, 21 et 22 qui correspondent.

---

## 7. La veille du rendu

1. **Projet Supabase actif.** Un projet gratuit se met en pause après une période sans activité. Ouvre supabase.com > ton projet : s'il affiche « Paused », clique **Restore project** et attends quelques minutes. Puis ouvre Orbit et connecte-toi : la liste doit s'afficher.
2. **Compte de démo avec les exemples.** Connecte-toi avec le compte de démo. S'il n'a plus ses données : Profil > « Vider la liste », puis sur l'accueil vide « Essayer avec des exemples ». Les dates partent du jour même : faites la veille, elles montrent « Demain » et « Dans X jours » le jour J. Ajoute un budget (Profil) pour montrer la barre.
3. **iPhone réinstallé.** Le profil gratuit vaut 7 jours (actuel : jusqu'au 8 déc. à 10 h 10). Si la démo tombe après, ou en cas de doute : refais « Renouveler l'autorisation de 7 jours » (5.1). Puis ouvre Orbit une fois, déconnectée du câble, en Wi-Fi.
4. **Réglages de démo** : Face ID activé, rappels activés, « Réduire les animations » désactivé, texte à la taille normale, mode Ne pas déranger.
5. **APK** : garde `app-release.apk` sur ton Drive, au cas où il faudrait le réinstaller.
6. **Dépôt** : tous les commits faits et poussés ; `git status` vide.

---

## 8. Ce qui reste à surveiller

- **La clé de débogage** qui signe l'APK est la même pour tous les projets React Native : elle ne prouve pas que l'app vient de toi. Suffisant pour une démo ; pour le Play Store, il faudrait une vraie clé (EAS la fabrique).
- **L'APK pèse plus de 100 Mo** : il contient le code natif des quatre architectures.
- **Le profil iPhone expire tous les 7 jours** (partie 5).
- **Le toast « Ton essai … est devenu payant »** du cahier des charges (F7, tableau des toasts) n'existe pas dans le code. Non ajouté : hors de cette étape.
- **Ta vraie adresse e-mail** figure dans `docs/05-donnees.md` (comptes de test de l'étape 05) et dans son PDF : à remplacer à l'étape 23, qui vérifie que le dépôt n'en contient aucune.

---

## Pour aller plus loin

- Expo CLI, `run:android --variant release` : https://docs.expo.dev/more/expo-cli/
- Expo, APK avec EAS Build : https://docs.expo.dev/build-reference/apk/
- Expo, mettre en place EAS Build : https://docs.expo.dev/build/setup/
- Expo, variables d'environnement : https://docs.expo.dev/guides/environment-variables/
- Expo, fichiers envoyés à EAS : https://docs.expo.dev/build-reference/project-upload/
- Expo, build de production en local : https://docs.expo.dev/guides/local-app-production/
- Expo, distribution interne (ad hoc payant) : https://docs.expo.dev/build/internal-distribution/
- Expo, préparer un iPhone (mode développeur) : https://docs.expo.dev/get-started/set-up-your-environment/?platform=ios&device=physical&mode=development-build&buildEnv=local
- Apple, comptes gratuit et payant : https://developer.apple.com/support/compare-memberships/
