# Orbit — Cahier des charges complet

Oct 30, 2026 · @Maelle

## Contexte et objectif

Orbit est une application mobile qui regroupe les abonnements d'une personne : ce qu'elle paie chaque mois, quand tombe chaque prélèvement, et où part son argent.

L'app est développée en React Native (Expo) avec Supabase, dans le cadre du TP de développement mobile (M2, UI / UX mobile). Ce cahier des charges couvre l'app complète telle que dessinée dans la maquette Orbit, et remplace celui de la V1.

Trois exigences du TP guident le document :

- au moins deux fonctionnalités natives : Orbit en a deux, les notifications de rappel et le verrouillage par Face ID ou empreinte ;
- des écrans conformes à la maquette, en clair et en sombre ;
- la checklist d'interface du cours : cibles tactiles, accessibilité, états des listes, thème centralisé.

## Choix structurants

Ces choix valent pour toute l'app ; ceux marqués « nouveau » changent par rapport à la V1.

| Sujet | Choix |
| --- | --- |
| Ton | Tutoiement partout, comme la maquette (« Ajoute ton premier abonnement »). Connexion et Inscription sont à passer au tutoiement. |
| Compte | E-mail et mot de passe avec Supabase Auth, sans confirmation par e-mail. Prénom et nom demandés à l'inscription. |
| Navigation | Barre d'onglets en bas : Abonnements, Statistiques, Profil. |
| Tags | Créés librement : un nom et une couleur parmi 8. Un seul tag par abonnement, facultatif. Aucun tag au départ. |
| Date saisie | La date du premier prélèvement ; l'app calcule la prochaine échéance. |
| Fréquences | Mensuelle ou annuelle. |
| Icône | Le logo du site du service, sinon l'initiale sur la couleur du tag. |
| Total mensuel | Mensuels + annuels ÷ 12, abonnements en pause exclus. Euro uniquement. |
| Budget (nouveau) | Un budget mensuel facultatif, saisi dans le profil, sert à la « part du budget » et à l'alerte de dépassement. |
| Apparence | Auto (par défaut, suit le téléphone), Clair ou Sombre. |
| Rappels (nouveau) | Notifications locales 3 jours avant, la veille et le jour même ; chaque moment se coche ou se décoche. Inactives tant que l'utilisateur ne les a pas autorisées. |
| Verrouillage (nouveau) | Face ID ou empreinte à l'ouverture, désactivé par défaut. |
| Présentation (nouveau) | Quelques écrans à faire glisser après l'inscription ou la première connexion, qui présentent l'app, ses gestes et ses autorisations. |
| Suppression (nouveau) | Double confirmation : la fenêtre « Supprimer Netflix ? », puis un toast « Annuler » de 5 secondes ; « Vider la liste » demande aussi une confirmation. |
| Exemples (nouveau) | Un bouton « Essayer avec des exemples » dans l'état vide et le profil, comme dans la maquette. |
| Hors connexion (nouveau) | Un état « Pas de connexion », distinct de l'erreur serveur, avec « Réessayer » ; rechargement automatique au retour du réseau. Rien n'est gardé ni synchronisé hors ligne. |

## Suivi

Les étapes 00 à 08 sont faites ; il reste 11 étapes, de 09 à 19. Le statut se change directement dans le tableau.

| Réf. | Fonctionnalité | Étape | Statut | Reste à faire |
| --- | --- | --- | --- | --- |
| F1 | Compte | 01–08 | Partiel | Prénom et nom à l'inscription, tutoiement |
| F2 | Ajouter un abonnement | 01–08 | Fait | Essai gratuit, lien de gestion, alerte de budget |
| F3 | Accueil | 01–08 | Partiel | Rangée de tags, onglet Statistiques actif, badge et compte à rebours d'essai, barre de budget, gestes de glissement, ligne d'économies |
| F4 | Filtrer et rechercher | 09 | À faire | Tout |
| F5 | Gérer les tags | 10 | À faire | Tout |
| F6 | Détail d'un abonnement | 11 | À faire | Tout |
| F7 | Modifier, pause, reprise, suppression | 12 | À faire | Tout |
| F8 | Statistiques | 13 | À faire | Tout |
| F9 | Profil complet | 14 | Partiel | Nom, budget, apparence, rappels, verrouillage, données |
| F10 | État vide et exemples | 14 | Partiel | Bouton « Essayer avec des exemples » |
| N1 | Notifications de rappel | 15 | À faire | Tout |
| N2 | Verrouillage Face ID / empreinte | 16 | À faire | Tout |
| F11 | Présentation (onboarding) | 17 | À faire | Présentation, écran de lancement (F12) et animations |
| — | Vérification checklist, iPhone et Android | 18–19 | À faire | Audit UI/UX, VoiceOver et TalkBack, clair et sombre |

## Fonctionnalités

Douze fonctionnalités couvrent la maquette ; les deux natives sont décrites à part, dans la section suivante.

### F1 — Compte

- Inscription : prénom, nom, e-mail, mot de passe (6 caractères minimum) et confirmation.
- Connexion par e-mail et mot de passe ; la session reste ouverte entre deux lancements.
- Erreurs en français et au tutoiement, sous le champ concerné : champ vide, e-mail invalide, mots de passe différents, mauvais identifiants, compte déjà existant.
- Tant que l'utilisateur n'est pas connecté, seuls Connexion et Inscription sont accessibles.

### F2 — Ajouter un abonnement

Le formulaire monte depuis le bas de l'écran et ne se cache jamais derrière le clavier.

| Champ | Obligatoire | Règle |
| --- | --- | --- |
| Nom du service | Oui | 1 à 50 caractères ; suggestions « Populaires » en puces |
| Site du service | Non | Domaine valide ; « https:// » et « www. » retirés ; aperçu du logo |
| Prix (€) | Oui | Supérieur à 0, 2 décimales, virgule ou point ; clavier numérique |
| Fréquence | Oui | Mensuel (par défaut) ou Annuel |
| Premier prélèvement | Oui | Choisi dans un calendrier, aujourd'hui par défaut |
| Tag | Non | Un tag existant, ou « + Nouveau tag » |
| Essai gratuit | Non | Case à cocher ; cochée, le champ de date devient « Fin de l'essai », qui est aussi le premier prélèvement |
| Lien de gestion | Non | Adresse de la page du compte chez le service (https://…), pour gérer ou résilier |

- Sous le formulaire : « Ton total passera à X € par mois ».
- Rien n'est enregistré tant qu'une erreur reste affichée.
- Après l'ajout : retour à l'accueil et toast « Netflix ajouté » avec « Annuler ».
- Si un budget est défini et que l'ajout le dépasse, la phrase passe en orange : « Ton total passera à 112,00 €, au-dessus de ton budget de 100 € ». L'ajout reste possible.

### F3 — Accueil (onglet Abonnements)

- En haut : la date du jour et le titre « Mes abonnements ».
- La carte du total : total mensuel, « soit X € par an », anneau avec le nombre d'abonnements, prélèvements des 7 prochains jours et leur somme.
- La rangée des tags, défilable, précédée de « Tous » ; elle n'apparaît qu'une fois un premier tag créé.
- « Prochains prélèvements » : la liste triée. Chaque ligne affiche l'icône, le nom, le rappel (badge « Aujourd'hui » ou « Demain », « Dans 3 jours », ou la date), le montant et « / mois » ou « / an ».
- Les abonnements en pause, en bas, regroupés sous l'intertitre « Abonnements en pause » (avec leur nombre), grisés et marqués d'un badge « En pause ». L'intertitre n'apparaît que s'il y en a au moins un.
- Le bouton « + » et la barre d'onglets.
- Tirer la liste vers le bas la recharge.
- Si un budget est défini, une barre de budget sous le total se remplit selon la part utilisée, avec « 68 % de ton budget de 150 € ». Au-delà de 100 %, elle reste pleine, passe en orange et affiche « 12,00 € au-dessus de ton budget ». Sans budget, un lien « Définir un budget » mène au profil.
- Un abonnement en essai porte un badge « Essai » et un compte à rebours « 5 jours d'essai restants » à la place du rappel (voir la règle « Rappel affiché »).
- Une barre de recherche au-dessus de la liste (F4).
- Si au moins un abonnement est en pause, une ligne sous la carte du total : « Tu économises 25,47 € par mois grâce à tes pauses ».
- Gestes sur une ligne d'abonnement :
  - glisser vers la gauche révèle un bouton rouge « Supprimer » ; le toucher, ou glisser jusqu'au bout, ouvre la fenêtre « Supprimer Netflix ? », puis le toast « Annuler » ;
  - glisser vers la droite révèle « Pause », ou « Reprendre » pour un abonnement en pause ; désactivé sur un essai ;
  - une seule ligne ouverte à la fois ; toucher ailleurs la referme.
- Au premier abonnement ajouté, la ligne glisse légèrement à gauche puis revient, une seule fois, pour montrer le geste.

### F4 — Filtrer et rechercher

- Toucher un tag filtre la liste ; « Tous » retire le filtre. Le tag actif est mis en avant.
- Le total reste celui de tous les abonnements.
- Tag sans abonnement : « Aucun abonnement dans Streaming », « Tu n'as encore rangé aucun abonnement dans ce tag. » et un bouton « Voir tous ».
- Un champ « Rechercher un abonnement » au-dessus de la liste filtre par nom pendant la frappe, sans tenir compte des majuscules ni des accents. Il se combine avec le tag sélectionné.
- Une croix vide le champ. Aucun résultat : « Aucun abonnement pour “ disn ” » et un bouton « Effacer la recherche ».

### F5 — Gérer les tags

- Créer un tag depuis le formulaire d'abonnement : nom unique, 30 caractères maximum, et une couleur parmi 8.
- Appui long sur un tag de l'accueil : renommer, changer la couleur, supprimer.
- Supprimer un tag garde ses abonnements, qui passent « sans tag » ; une confirmation indique combien sont concernés.

### F6 — Détail d'un abonnement

- En-tête : icône, nom, tag et fréquence, montant et unité, bouton « Modifier ».
- En pause : bandeau « En pause — exclu du total jusqu'à sa reprise. »
- Prochain prélèvement : date en toutes lettres et compte à rebours (« J-3 »).
- Coût annuel et part du budget. Sans budget, la carte reste affichée avec « Aucun budget défini ».
- Les 3 prochaines échéances avec leur montant.
- Rappels : les moments réglés dans le profil (« 3 jours avant, la veille »), ou « Désactivés ».
- Actions : « Mettre en pause » ou « Reprendre », et « Supprimer » en rouge.
- En essai : bandeau « Essai gratuit · 5 jours restants », « Devient payant le 12 novembre · 13,49 € / mois » et une barre qui montre l'avancement de l'essai.
- Si un lien de gestion est renseigné : bouton « Gérer ou résilier », qui ouvre la page dans le navigateur intégré (`expo-web-browser`).

### F7 — Modifier, mettre en pause, reprendre, supprimer

- Modifier ouvre le formulaire de F2 prérempli, titré « Modifier l'abonnement ».
- Mettre en pause retire l'abonnement du total, des statistiques et des rappels. Reprendre l'y remet, sur son calendrier d'origine.
- Supprimer ouvre d'abord la fenêtre « Supprimer Netflix ? » (« Il sera retiré d'Orbit et de tes rappels. Ça ne le résilie pas chez le service. » ; pour un essai : « L'essai sera retiré d'Orbit, mais pas résilié : pense à le faire chez le service. »). Confirmer efface l'abonnement et ramène à l'accueil, avec le toast de suppression et « Annuler » pendant 5 secondes. Annuler le recrée à l'identique.
- Un essai gratuit ne se met pas en pause : l'essai continue chez le service quoi qu'il arrive, et la pause couperait le rappel de fin. Le détail propose à la place « Gérer ou résilier ».
- La pause enregistre sa date de début, qui sert au compteur d'économies.

### Messages de confirmation (toasts)

Chaque action affiche un toast en bas de l'écran pendant 5 secondes, lu par VoiceOver et TalkBack. Le texte change selon qu'il s'agit d'un abonnement ou d'un essai gratuit.

| Action | Abonnement | Essai gratuit | Bouton |
| --- | --- | --- | --- |
| Ajout | « Netflix ajouté · prochain prélèvement le 12 nov. » | « Essai Disney+ ajouté · gratuit jusqu'au 12 nov. » | Annuler |
| Modification | « Netflix modifié » | « Essai Disney+ modifié » | — |
| Pause | « Netflix en pause · 13,49 € économisés par mois » | Impossible (voir F7) | Annuler |
| Reprise | « Netflix repris · prochain prélèvement le 12 nov. » | — | Annuler |
| Suppression | « Netflix supprimé d'Orbit » | « Essai Disney+ supprimé · pense à le résilier chez le service » | Annuler |
| Fin d'essai atteinte | — | « Ton essai Disney+ est devenu payant » (à l'ouverture de l'app, une fois) | Voir |
| Erreur | « Ça n'a pas marché, réessaie. » | idem | Réessayer |
| Erreur sans réseau | « Pas de connexion · Rien n'a été enregistré, réessaie une fois connecté. » | idem | Réessayer |

Un nouveau toast remplace le précédent. Supprimer dans Orbit ne résilie pas chez le service : le toast d'un essai le rappelle, parce que c'est là que l'oubli coûte.

### F8 — Statistiques

- Un choix Mois / Année qui bascule tous les montants de l'écran.
- Un anneau de répartition par tag, avec le pourcentage de chaque tag ; les abonnements sans tag forment « Sans tag ».
- Le calendrier du mois en cours, avec un point de la couleur du tag sur chaque jour de prélèvement.
- « Le plus cher » : l'abonnement au plus gros coût mensuel et son montant.
- État vide : « Pas encore de statistiques », « Ajoute un abonnement pour voir où part ton argent, catégorie par catégorie. » et le bouton « Ajouter un abonnement ».
- Une carte « Tes économies » : « 25,47 € par mois » grâce aux pauses en cours, et « 76,41 € économisés depuis le début ». Masquée tant qu'aucun abonnement n'a été mis en pause.

### F9 — Profil

| Bloc | Contenu |
| --- | --- |
| En-tête | Initiales, prénom et nom, e-mail ; nombre d'abonnements, part du budget utilisée, « membre depuis oct. 2026 » |
| Apparence | Auto / Clair / Sombre, appliqué tout de suite |
| Informations | Prénom et nom modifiables ; e-mail en lecture seule ; budget mensuel en €, facultatif |
| Rappels | Interrupteur « Rappels avant prélèvement » et trois moments à cocher : 3 jours avant, la veille, le jour même (N1) |
| Sécurité | Interrupteur « Verrouiller avec Face ID » ou « … avec l'empreinte » (N2) |
| Données | « Charger les exemples », « Vider la liste » (avec confirmation), « Revoir la présentation » |
| Bas de page | Bouton « Se déconnecter », bouton « Supprimer mon compte », puis « Orbit 1.0.0 » |

#### Suppression du compte (ajout du 26 nov. 2026, checklist du projet final)

- « Supprimer mon compte » (bouton rouge, sous « Se déconnecter ») ouvre la fenêtre « Supprimer ton compte ? » : « C'est définitif. Ton compte, tes abonnements et tes tags seront effacés, et tes rappels annulés. Ça ne résilie rien chez les services. », avec « Annuler » et « Supprimer ». Pas de toast « Annuler » : la suppression ne se rattrape pas.
- Pendant la suppression, « Supprimer » est grisé et la fenêtre ne se ferme pas.
- Réussite : les rappels programmés sont annulés, les préférences gardées sur le téléphone sont effacées (thème, rappels, verrouillage, aide au geste), l'utilisateur est déconnecté et revient sur Connexion, qui affiche « Ton compte a été supprimé. »
- Échec, y compris sans réseau : rien n'est supprimé, ni sur le serveur ni sur le téléphone, et un toast d'erreur s'affiche : « Ton compte n'a pas été supprimé. Vérifie ta connexion, puis réessaie. » Pas de bouton « Réessayer » : il relancerait une action définitive sans confirmation.
- La suppression passe par un traitement côté serveur (Edge Function `delete-account`), seul à détenir la clé secrète. Le compte supprimé est toujours celui de la personne connectée, lu dans son jeton de session.

### F10 — État vide et exemples

- Sans abonnement, l'accueil affiche l'illustration d'orbite, « Rien en orbite pour l'instant », « Ajoute ton premier abonnement : Orbit calcule ton total et te prévient avant chaque prélèvement. », puis les boutons « Ajouter un abonnement » et « Essayer avec des exemples ».
- Les exemples ajoutent 7 abonnements (Netflix, Spotify, Box internet, Forfait mobile, iCloud+, Salle de sport, Disney+) et leurs tags, datés à partir du jour même. Ce sont ensuite de vrais abonnements, modifiables et supprimables.

### F11 — Présentation (onboarding)

Après l'inscription, ou à la première connexion sur un téléphone, cinq écrans à faire glisser présentent Orbit avant l'accueil.

| Écran | Titre | Contenu | Boutons |
| --- | --- | --- | --- |
| 1 | « Tous tes abonnements en orbite » | Le total du mois et les prochains prélèvements, d'un coup d'œil | Suivant |
| 2 | « Ne paie plus pour rien » | Essais gratuits suivis, lien « Gérer ou résilier », compteur d'économies | Suivant |
| 3 | « Les bons gestes » | Une ligne animée : glisser à gauche pour supprimer, à droite pour mettre en pause ; appui long sur un tag pour le modifier | Suivant |
| 4 | « Ne rate plus aucun prélèvement » | La feuille d'explication des rappels (N1) | « Activer les rappels », « Plus tard » |
| 5 | « Garde tes abonnements pour toi » | La feuille d'explication du verrouillage (N2) ; écran sauté si le téléphone n'a pas de biométrie | « Activer Face ID », « Plus tard » |

- Des points en bas indiquent l'écran courant ; on glisse ou on touche « Suivant ».
- « Passer », en haut à droite, mène directement à l'accueil.
- Le dernier écran se termine par « C'est parti ».
- Vue une fois par téléphone ; « Revoir la présentation » dans le profil la relance, sans les écrans d'autorisation déjà accordée.
- Avec « Réduire les animations » activé sur le téléphone, l'animation de l'écran 3 devient une image fixe.

### F12 — Écran de lancement (splash)

À chaque lancement, le logo Orbit s'affiche et une planète tourne autour de lui pendant que l'app se prépare, comme dans la maquette « Lancement, compte et verrouillage ».

1. **Splash natif** (`expo-splash-screen`, réglé dans `app.json`) : le logo centré sur le fond du thème, clair ou sombre selon le téléphone. Il s'affiche pendant le démarrage du code.
2. **Splash animé**, à l'identique et sans saut visible : un anneau d'orbite autour du logo, et une planète de la couleur d'accent qui en fait le tour en 4 secondes, en boucle. Le petit satellite du logo décrit une ellipse (deux mouvements horizontal et vertical décalés, 1,6 s par aller-retour).
3. Pendant ce temps : reprise de la session, lecture des préférences, chargement des abonnements, reprogrammation des notifications.
4. **Sortie** : la planète finit son tour, le logo rétrécit légèrement et s'efface en fondu (300 ms), puis apparaît l'écran suivant (Connexion, Présentation, Verrouillage ou Accueil).

- Comme dans la maquette, la sortie commence à 3,4 secondes (fondu de 300 ms, écran suivant à 3,7 s), ou plus tard si l'app n'est pas encore prête ; au-delà de 8 secondes, l'app passe à l'accueil, qui affiche son propre état de chargement ou d'erreur.
- Avec « Réduire les animations » : la planète reste immobile et seul le fondu de sortie est joué.
- Le logo et la planète sont en SVG, avec les couleurs de `theme.ts`.

## Fonctionnalités natives

Orbit utilise deux capacités du téléphone, chacune avec une bibliothèque Expo ; chacune demande sa permission au moment où l'utilisateur l'active, jamais au lancement.

### N1 — Notifications de rappel (`expo-notifications`)

- Profil : interrupteur « Rappels avant prélèvement », puis trois moments à cocher : 3 jours avant, la veille, le jour même. Par défaut, 3 jours avant et la veille sont cochés ; le jour même est en option.
- Chaque rappel part à 9 h 00, avec un texte adapté au moment :

| Moment | Titre | Texte |
| --- | --- | --- |
| 3 jours avant | « Netflix revient dans 3 jours » | « 13,49 € prévus jeudi. Tu l'utilises toujours ? » |
| La veille | « Netflix, c'est demain » | « 13,49 € partent demain. Encore temps de le mettre en pause. » |
| Le jour même | « Netflix passe aujourd'hui » | « 13,49 € quittent ton compte aujourd'hui. » |
| Fin d'essai, la veille | « Ton essai Netflix se termine demain » | « Ensuite, 13,49 € par mois. Résilie avant si tu ne le gardes pas. » |
| Plusieurs le même jour | « 2 prélèvements demain » | « Netflix et Spotify, 23,48 € au total. » |

- « jeudi » est le jour de la semaine du prélèvement. Un abonnement annuel dit « par an » au lieu de « par mois ».
- Fin d'essai 3 jours avant et le jour même : même texte, titre « Ton essai Netflix se termine dans 3 jours » ou « Ton essai Netflix se termine aujourd'hui ». Plusieurs prélèvements : « 2 prélèvements dans 3 jours », « 2 prélèvements aujourd'hui ».
- Plusieurs prélèvements le même jour : une seule notification.
- Seule la prochaine échéance de chaque abonnement actif est programmée. Tout est reprogrammé à chaque ouverture de l'app et après chaque ajout, modification, pause ou suppression. iOS limite à 64 notifications programmées : on garde les plus proches.
- Les abonnements en pause n'envoient rien.
- Toucher la notification ouvre le détail de l'abonnement (ou l'accueil si elle en regroupe plusieurs).
- Android : un canal « Rappels de prélèvement ».

### N2 — Verrouillage par Face ID ou empreinte (`expo-local-authentication`)

- Profil : interrupteur « Verrouiller avec Face ID » (ou « … avec l'empreinte » sur Android), désactivé par défaut. L'activer demande une première authentification réussie.
- App verrouillée au lancement et au retour après plus de 30 secondes en arrière-plan.
- Écran de verrouillage : logo, « Orbit est verrouillé », bouton « Déverrouiller ». Face ID (ou l'empreinte) se lance tout seul dès que l'écran apparaît, une seule fois ; « Déverrouiller » sert à réessayer après une annulation ou un échec. Le code du téléphone sert de solution de secours.
- Téléphone sans biométrie configurée : interrupteur inactif, avec « Configure Face ID ou une empreinte dans les réglages du téléphone. » (sur Android : « Configure une empreinte dans les réglages du téléphone. »)
- La préférence est gardée sur le téléphone ; la déconnexion la réinitialise.

### Expliquer avant de demander

Avant chaque fenêtre système, Orbit affiche sa propre feuille qui explique ce que l'utilisateur y gagne. Le système ne laisse demander qu'une fois : « Plus tard » ferme la feuille sans déclencher la fenêtre système, pour pouvoir reproposer plus tard.

| Fonction | Quand la feuille apparaît | Titre | Texte | Boutons |
| --- | --- | --- | --- | --- |
| N1 Notifications | Écran 4 de la présentation ; si « Plus tard », à nouveau après l'ajout du premier abonnement ; puis depuis le profil | « Ne rate plus aucun prélèvement » | « Orbit te prévient 3 jours avant et la veille de chaque prélèvement : jamais de surprise sur ton compte, et le temps de résilier ce que tu n'utilises plus. » | « Activer les rappels », « Plus tard » |
| N2 Verrouillage | Écran 5 de la présentation, puis depuis le profil | « Garde tes abonnements pour toi » | « Tes montants, tes dates et tes services restent privés : personne ne peut ouvrir Orbit sans ton visage ou ton empreinte, même avec ton téléphone déverrouillé. » | « Activer Face ID », « Plus tard » |

- Chaque feuille a une illustration simple (cloche, cadenas) aux couleurs du thème.
- « Plus tard » n'est reproposé automatiquement qu'une fois, 7 jours après ; ensuite, seulement depuis le profil.
- Permission déjà refusée dans le système : la feuille le dit (« Les notifications sont coupées dans les réglages ») et son bouton devient « Ouvrir les réglages ».

### Permissions

| Fonction | iOS (`app.json`) | Android | Texte affiché |
| --- | --- | --- | --- |
| N1 Notifications | Demande système, pas de clé | `POST_NOTIFICATIONS` (Android 13+) | Fenêtre système |
| N2 Face ID | `NSFaceIDUsageDescription` | `USE_BIOMETRIC` | « Orbit utilise Face ID pour protéger tes abonnements. » |

Face ID ne fonctionne pas dans Expo Go : ces deux fonctions se testent avec un build de développement (`npx expo run:ios`, `npx expo run:android`).

## Animations

Les animations doivent rendre Orbit vivante sans jamais ralentir l'utilisateur : courtes, souples, et toujours interruptibles.

### Principes

- Interactions (pression, glissement, bascule) entre 150 et 300 ms ; apparition de données jusqu'à 700 ms au plus.
- Mouvements en ressort (`withSpring`) pour ce qui suit le doigt, courbes douces (`withTiming`, sortie ralentie) pour le reste.
- Tout tourne sur le fil d'interface avec `react-native-reanimated`, à 60 images par seconde, y compris sur Android d'entrée de gamme.
- Aucune animation n'empêche d'agir : on peut toucher, glisser ou revenir pendant qu'elle joue.
- Avec « Réduire les animations » activé (`useReducedMotion`) : les mouvements deviennent de simples fondus, les boucles s'arrêtent, les compteurs affichent directement leur valeur.

### Catalogue

| Élément | Animation | Durée |
| --- | --- | --- |
| Écran de lancement | Planète en orbite autour du logo, satellite du logo en ellipse, puis fondu de sortie (F12) | 4 s par tour, 1,6 s, 300 ms |
| Total mensuel | Le montant défile jusqu'à sa valeur au premier affichage et à chaque changement | 600 ms |
| Anneau du nombre d'abonnements et anneau de répartition | Se dessinent de 0 à leur valeur ; les segments se suivent | 700 ms |
| Barre de budget | Se remplit ; le passage à l'orange se fait en fondu | 600 ms |
| Liste d'abonnements | Les lignes entrent en cascade (fondu + montée de 8 pt), 40 ms d'écart, 8 premières lignes seulement | 250 ms chacune |
| Ajout, suppression, pause | La ligne se déplie ou se replie ; mise en pause, elle glisse vers « Abonnements en pause » (`LinearTransition`) | 250 ms |
| Glissement d'une ligne | Suit le doigt ; l'icône d'action grossit au seuil ; rebond au relâchement | Ressort |
| Rangée de tags | Le fond du tag actif glisse d'une puce à l'autre | 200 ms |
| Formulaire et feuilles | Montent depuis le bas avec un léger rebond ; se ferment en glissant vers le bas | Ressort |
| Toast | Monte depuis le bas ; une fine barre montre les 5 secondes restantes | 200 ms |
| Badges « Demain » et « Fin demain » | Petit rebond à leur première apparition du jour | 300 ms |
| Mois / Année (Statistiques) | Les montants défilent vers leur nouvelle valeur | 400 ms |
| Présentation | Illustrations en léger décalage (parallaxe) ; le point actif s'allonge ; les éléments de chaque écran entrent en cascade (fondu et montée, 200, 320 puis 440 ms de décalage) | Suit le doigt, 500 ms |
| Présentation, illustrations | Écran 1 : la carte du total flotte de 6 pt de haut en bas. Écran 2 : la barre d'économies se remplit. Écran 3 : la ligne de démonstration glisse à gauche puis à droite, en boucle, et un anneau pulse autour de la puce de tag pour montrer l'appui long. Écran 4 : deux notifications tombent du haut, l'une après l'autre | 5 s, 1,2 s, 4,2 s et 1,6 s, 700 ms (la 2ᵉ à 900 ms) |
| Verrouillage | Une ligne de scan parcourt l'icône Face ID de haut en bas, et un anneau d'accent pulse autour d'elle, en boucle | 1,8 s, 2,4 s |
| Fenêtres de confirmation | Apparaissent en fondu avec un léger zoom (94 % → 100 %) ; le fond s'assombrit en fondu | 200 ms |
| État vide | L'orbite de l'illustration tourne lentement, en boucle | 8 s par tour |
| Boutons et lignes | À la pression, réduction à 97 % et légère baisse d'opacité | 120 ms |
| Navigation | Transitions natives : glissement sur iOS, fondu et montée sur Android | Système |

### Micro-animations, écran par écran

Des détails légers, de 150 à 400 ms, qui confirment chaque action sans la ralentir.

| Écran | Moment | Animation |
| --- | --- | --- |
| Connexion, Inscription | Erreur de saisie | Le champ tremble légèrement de gauche à droite (3 oscillations), puis le message apparaît en fondu |
| Connexion, Inscription | Envoi | Le texte du bouton laisse place à une petite planète qui tourne autour d'un anneau en pointillés (1,2 s par tour) |
| Connexion, Inscription | Œil du mot de passe | L'icône passe d'ouvert à barré en fondu croisé |
| Verrouillage | Attente | La ligne de scan et l'anneau pulsé tournent en boucle autour de l'icône Face ID |
| Verrouillage | Déverrouillage | Le cadenas s'ouvre, puis l'écran s'efface ; en cas d'échec, il tremble |
| Accueil | Tirer pour recharger | La planète d'orbite sert d'indicateur et tourne pendant le chargement |
| Accueil | Chargement | Les lignes « squelettes » sont traversées par un reflet lumineux (1,2 s, en boucle) |
| Accueil | Retour après un ajout | La nouvelle ligne s'allume d'un fond d'accent léger qui s'estompe en 1 s, pour qu'on la repère |
| Accueil | « Annuler » dans un toast | La ligne réapparaît à sa place en se dépliant |
| Accueil | Défilement | Le grand titre « Mes abonnements » se réduit en titre compact dans la barre du haut |
| Accueil | Recherche | Le champ s'élargit au toucher, la croix apparaît en fondu, les lignes filtrées se réorganisent en glissant |
| Accueil | Ligne d'économies | Le montant défile et se teinte brièvement de vert quand il augmente |
| Barre d'onglets | Changement d'onglet | L'icône active rebondit légèrement et passe du contour au plein |
| Bouton « + » | Pression | Il tourne de 45° pendant que le formulaire monte, et revient à la fermeture |
| Formulaire | Site valide | L'initiale de l'aperçu se transforme en logo par fondu croisé |
| Formulaire | Puce « Populaires » | La puce touchée grossit un instant et le nom s'écrit dans le champ |
| Formulaire | Case « Essai gratuit » | Le libellé de la date passe à « Fin de l'essai » en fondu croisé |
| Formulaire | « Ton total passera à… » | Le montant défile à chaque changement de prix ou de fréquence |
| Formulaire | Enregistrement réussi | Le bouton affiche une coche pendant 400 ms, puis la feuille se ferme |
| Gestion du tag | Choix de couleur | Le rond choisi grossit et s'entoure d'un anneau |
| Gestion du tag | Suppression | La puce rétrécit et disparaît, les autres se resserrent |
| Détail | Ouverture | L'icône passe de 90 % à 100 % pendant que l'en-tête apparaît en fondu |
| Détail | Mettre en pause, Reprendre | L'icône du bouton passe de pause à lecture par fondu croisé ; le bandeau « En pause » se déplie |
| Statistiques | Affichage | Les points du calendrier apparaissent jour après jour, en cascade rapide |
| Profil | Changement de thème | Les couleurs passent de l'un à l'autre en fondu (300 ms) au lieu de basculer d'un coup |
| Profil | Budget saisi | La part du budget de l'en-tête défile vers sa nouvelle valeur |
| Feuilles d'autorisation | Apparition | La cloche se balance une fois ; le cadenas se ferme une fois (600 ms) |
| Présentation | Bouton « Suivant » | À la pression, la flèche avance de 3 pt |

Comme le reste, ces animations se réduisent à des fondus, ou disparaissent, quand « Réduire les animations » est activé.

## Règles de calcul

Tout se calcule dans l'app à partir de la date du premier prélèvement ; rien de calculé n'est stocké. Ces règles sont couvertes par les tests automatiques (`npm test`), à compléter pour les nouvelles.

| Valeur | Règle |
| --- | --- |
| Prochaine échéance | Ajouter 1 mois ou 1 an à la date de départ jusqu'à atteindre aujourd'hui ou après. Jour absent du mois : dernier jour (31 janv. → 28 févr. → 31 mars), toujours recalculé depuis le jour d'origine. |
| 3 prochaines échéances | La prochaine échéance, puis les deux suivantes avec la même règle. |
| Rappel affiché | Abonnement : plus de 7 jours, la date (« 12 nov. ») en gris ; 4 à 7 jours, « Dans X jours » en couleur normale ; 2 à 3 jours, « Dans X jours » en orange ; 1 jour, badge rouge « Demain » ; 0, badge rouge « Aujourd'hui ». Essai : « X jours d'essai restants » en couleur normale, en orange à 2 et 3 jours, puis badges rouges « Fin demain » et « Fin aujourd'hui ». Le texte porte toujours l'information ; la couleur ne fait que la renforcer. |
| Compte à rebours | « J-X », X = jours jusqu'à la prochaine échéance ; « Aujourd'hui » à 0. |
| Tri de la liste | Actifs par prochaine échéance croissante, puis par nom ; en pause ensuite, par nom. |
| Coût mensuel | Prix d'un mensuel ; prix ÷ 12 pour un annuel ; 0 en pause. |
| Total mensuel | Somme des coûts mensuels, arrondie au centime (« 107,05 € »). |
| Total annuel | Total mensuel × 12. |
| 7 prochains jours | Abonnements actifs dont la prochaine échéance tombe dans les 7 jours, et la somme de leurs prix. |
| Coût annuel (détail) | Prix × 12 pour un mensuel, prix pour un annuel. |
| Part du budget | Coût mensuel ÷ budget, en %, arrondi à l'unité. Profil : total mensuel ÷ budget. Sans budget : masquée dans le profil ; « Aucun budget défini » dans le détail. |
| Répartition par tag | Coût mensuel de chaque tag ÷ total, en %. En mode Année, les montants sont × 12 et les pourcentages restent les mêmes. |
| Le plus cher | L'abonnement actif au plus gros coût mensuel ; à égalité, le premier par nom. |
| Date de la notification | Prochaine échéance moins chaque délai coché (3 jours, 1 jour, 0), à 9 h 00 ; un rappel dont l'heure est passée est sauté. Plusieurs prélèvements le même jour donnent une seule notification. |
| Icône | `https://www.google.com/s2/favicons?domain=<site>&sz=128` ; sans site ou en cas d'échec, l'initiale en majuscule sur la couleur du tag (gris sans tag). |
| Essai gratuit | En essai tant que la date de fin n'est pas atteinte : coût mensuel 0, donc exclu du total et des statistiques. Le jour de la fin, il devient un abonnement normal et le badge disparaît. |
| Alerte de budget | Si un budget est défini et que le total mensuel le dépasse : écart = total − budget, affiché en orange. Aucune alerte sans budget. |
| Recherche | Le nom contient le texte saisi, en ignorant majuscules et accents ; appliquée après le filtre par tag, l'ordre de tri est conservé. |
| Barre de budget | Remplissage = total mensuel ÷ budget, plafonné à 100 %. Couleur normale jusqu'à 100 %, orange au-delà. |
| Économies par mois | Somme des coûts mensuels (prix d'origine) des abonnements en pause. |
| Économies depuis le début | Pour chaque abonnement en pause : nombre d'échéances tombées depuis la date de pause × prix. Les suppressions ne comptent pas, car on ne sait pas si le service a été résilié. |

Dates et montants au format français, dans le fuseau horaire du téléphone.

## Écrans et navigation

L'app compte onze écrans, organisés autour de trois onglets toujours visibles en bas ; le schéma en montre neuf, le lancement et le verrouillage étant à part.

&#91;embedded content: navigation · 8 écrans, 3 onglets, 2 applications du téléphone\]

L'écran de verrouillage (N2) s'affiche par-dessus n'importe quel écran au lancement et au retour de l'arrière-plan. Le formulaire et la gestion du tag montent depuis le bas ; tous les autres écrans ont un bouton retour.

| Écran | Titre affiché | Contenu |
| --- | --- | --- |
| Connexion | « Connexion » | E-mail, mot de passe, lien vers l'inscription |
| Inscription | « Créer un compte » | Prénom, nom, e-mail, mot de passe, confirmation |
| Verrouillage | « Orbit est verrouillé » | Logo, bouton « Déverrouiller » |
| Abonnements (onglet) | « Mes abonnements » | Total, tags, liste, bouton +, ou état vide |
| Statistiques (onglet) | « Statistiques » | Mois / Année, répartition, calendrier, le plus cher |
| Profil (onglet) | « Compte et paramètres » | Blocs de F9 |
| Détail | Nom du service | Informations, rappels, « Gérer ou résilier », actions |
| Formulaire | « Nouvel abonnement » ou « Modifier l'abonnement » | Champs de F2 |
| Gestion du tag | « Nouveau tag » ou « Modifier le tag » | Nom, 8 couleurs, suppression |
| Présentation | Titre de chaque écran (F11) | 5 écrans à faire glisser, points, « Passer » |
| Lancement | Aucun (logo seul) | Logo Orbit et planète en orbite (F12) |

## Les états des écrans de données

La liste de l'accueil et l'écran Statistiques gèrent chacun ces états, en clair comme en sombre. La fiche détail gère le chargement, l'erreur et le hors-ligne.

| État | Quand | Ce que voit l'utilisateur |
| --- | --- | --- |
| Chargement | Première lecture des données | 4 lignes « squelettes » grises à la place des abonnements ; pas de total |
| Contenu | Au moins un abonnement | La liste triée (F3) ou les statistiques (F8) |
| Vide | Aucun abonnement | L'état vide de F10, ou celui de F8, avec l'action à faire |
| Aucun résultat | Tag sélectionné sans abonnement | « Aucun abonnement dans Streaming » et « Voir tous » (F4) |
| Erreur | Le réseau fonctionne, mais Supabase ne répond pas ou renvoie une erreur | « Impossible de charger tes abonnements. », « Le serveur ne répond pas. Réessaie dans un instant. » et un bouton « Réessayer » |
| Hors-ligne | Le téléphone n'a pas de réseau | Une icône de Wi-Fi barré, « Pas de connexion », « Vérifie ton Wi-Fi ou tes données mobiles. Orbit se met à jour dès que le réseau revient. » et un bouton « Réessayer » |

Le réseau coupe alors que des données sont déjà à l'écran : elles restent affichées, et un bandeau sous le titre indique « Pas de connexion · Tu vois tes dernières données chargées. ». Au retour du réseau, les écrans ouverts se rechargent seuls et le bandeau disparaît. L'app ne garde aucune donnée sur le téléphone : fermée sans réseau, elle rouvre sur l'état hors-ligne.

Ouverte sans réseau avec une session expirée, l'app affiche l'état hors-ligne au lieu de Connexion, puis reprend la session au retour du réseau.

Une erreur pendant un ajout, une modification, une pause ou une suppression laisse l'écran tel quel (le formulaire garde ce qui a été saisi) et affiche un toast « Ça n'a pas marché, réessaie. », ou, sans réseau, « Pas de connexion · Rien n'a été enregistré, réessaie une fois connecté. »

## Exigences UI/UX et accessibilité

Chaque écran doit passer la checklist d'interface du cours avant la remise ; on coche au fil de l'audit (étapes 18 et 19).

### Interface

- [ ] Cibles tactiles d'au moins 44 pt : boutons 44 × 44, puces de tag 40 pt de haut + `hitSlop`, lignes d'abonnement de 64 pt, bouton « + » de 60 × 60.
- [ ] Aucun texte coupé avec la taille de police système la plus grande : les textes s'adaptent, les lignes passent à la ligne.
- [ ] Safe areas respectées : iPhone à Dynamic Island (59 pt en haut, 34 pt en bas) et Android edge-to-edge (`react-native-safe-area-context`).
- [ ] Le clavier ne cache jamais le champ actif (formulaire, profil, connexion).
- [ ] Un retour visuel sur chaque pression : opacité ou fond légèrement plus foncé.
- [ ] Mode sombre sans texte invisible ni logo disparu : contraste d'au moins 4,5:1 dans les deux thèmes.
- [ ] Chaque écran a un titre.
- [ ] Les états vides disent quoi faire et proposent le bouton pour le faire.
- [ ] Les actions destructrices demandent confirmation ou offrent un « Annuler ».
- [ ] Les conventions de chaque plateforme sont suivies : feuille modale et retour par balayage sur iOS, bouton retour sur Android.
- [ ] Pas de carte dans une carte, un seul rythme d'espacement (multiples de 4).
- [ ] Les animations respectent « Réduire les animations » et restent fluides sur un Android d'entrée de gamme.

### Accessibilité

- [ ] VoiceOver et TalkBack lisent quelque chose de sensé sur chaque bouton : `accessibilityLabel` sur les boutons-icônes (« Ajouter un abonnement », « Retour », « Fermer »).
- [ ] Une ligne d'abonnement se lit d'une traite : « Netflix, 13,49 € par mois, prélevé demain ».
- [ ] Onglets, interrupteurs et filtres annoncent leur rôle et leur état (sélectionné, activé).
- [ ] L'app est parcourue en entier avec VoiceOver ou TalkBack.
- [ ] Chaque geste de glissement a un équivalent sans geste : actions VoiceOver et TalkBack (`accessibilityActions` « Supprimer », « Mettre en pause ») et boutons du détail.
- [ ] Les couleurs du compte à rebours et de la barre de budget ne portent jamais seules l'information.

### Thème et code

- [ ] Couleurs, polices (Space Grotesk, Plus Jakarta Sans) et espacements dans `theme.ts`, pour le clair et le sombre ; aucun code hexadécimal ailleurs dans le code.
- [ ] Tous les écrans sont conformes à la maquette, en clair et en sombre.
- [ ] Cinq remarques reçues lors de l'audit croisé, dont au moins trois corrigées.

## Modèle de données Supabase

Les deux tables existantes suffisent, avec trois colonnes de plus sur les abonnements ; le prénom, le nom et le budget vont dans les métadonnées du compte. Aucune nouvelle table n'est nécessaire.

### Table `tags` (existante)

| Colonne | Type | Contraintes |
| --- | --- | --- |
| id | uuid | Clé primaire, `gen_random_uuid()` |
| user\_id | uuid | `auth.users(id)`, suppression en cascade, `auth.uid()` par défaut |
| name | text | 1 à 30 caractères, unique par utilisateur |
| color | text | Une des 8 couleurs de la palette |
| created\_at | timestamptz | `now()` |

### Table `subscriptions` (existante)

| Colonne | Type | Contraintes |
| --- | --- | --- |
| id | uuid | Clé primaire, `gen_random_uuid()` |
| user\_id | uuid | `auth.users(id)`, suppression en cascade, `auth.uid()` par défaut |
| name | text | 1 à 50 caractères |
| price | numeric(10,2) | Supérieur à 0 |
| billing\_cycle | text | `'monthly'` ou `'yearly'` |
| start\_date | date | Date du premier prélèvement |
| tag\_id | uuid | Facultatif, `tags(id)`, mis à nul si le tag est supprimé |
| website | text | Facultatif, domaine seul |
| is\_paused | boolean | `false` par défaut |
| created\_at | timestamptz | `now()` |
| updated\_at | timestamptz | `now()`, mis à jour à chaque modification |
| is\_trial (nouveau) | boolean | false par défaut ; si true, start\_date est la fin de l'essai |
| manage\_url (nouveau) | text | Facultatif, commence par https:// |
| paused\_at (nouveau) | timestamptz | Rempli à la mise en pause, vidé à la reprise ; sert aux économies |

### Métadonnées du compte (`user_metadata`)

| Clé | Type | Usage |
| --- | --- | --- |
| first\_name | texte | Prénom, saisi à l'inscription, modifiable dans le profil |
| last\_name | texte | Nom, idem |
| monthly\_budget | nombre ou nul | Budget mensuel en €, facultatif |

Lecture avec `supabase.auth.getUser()`, écriture avec `supabase.auth.updateUser({ data: … })`. La date « membre depuis » vient de `created_at` du compte.

### Gardé sur le téléphone (AsyncStorage)

- Le thème choisi (Auto, Clair, Sombre).
- Les rappels : activés ou non, et le délai.
- Le verrouillage biométrique : activé ou non.
- La présentation déjà vue, et l'aide au geste de glissement déjà montrée.

Tout est effacé à la suppression du compte (F9).

### Sécurité (RLS)

RLS activée sur les deux tables, avec une politique par opération (lecture, ajout, modification, suppression) limitée à `user_id = auth.uid()`. Déjà vérifiée avec deux comptes de test (20 vérifications conformes).

« Vider la liste » supprime les abonnements de l'utilisateur ; ses tags restent. « Charger les exemples » insère les 7 abonnements et crée les tags manquants.

## Stack technique

La base actuelle est conservée ; seules les trois bibliothèques natives s'ajoutent.

| Besoin | Choix |
| --- | --- |
| Framework | React Native avec Expo, en TypeScript |
| Navigation | Expo Router, avec un groupe d'onglets (Abonnements, Statistiques, Profil) |
| Données et comptes | Supabase (`@supabase/supabase-js`) |
| Session et préférences | `@react-native-async-storage/async-storage` |
| Dates | `date-fns`, locale française |
| Sélecteur de date | `@react-native-community/datetimepicker` |
| Safe areas | `react-native-safe-area-context` |
| Graphiques (anneaux) | `react-native-svg` |
| Notifications (N1, nouveau) | `expo-notifications` |
| Biométrie (N2, nouveau) | `expo-local-authentication` |
| Tests | `jest-expo`, lancés avec `npm test` |
| Thème | `theme.ts` : couleurs claires et sombres, Space Grotesk et Plus Jakarta Sans, espacements |
| Plateformes | iOS et Android, testés sur simulateur et sur un vrai téléphone |
| Lien « Gérer ou résilier » (nouveau) | expo-web-browser |
| Gestes de glissement et présentation (nouveau) | react-native-gesture-handler (ReanimatedSwipeable) et react-native-reanimated |
| Écran de lancement (nouveau) | expo-splash-screen, puis une animation react-native-reanimated et react-native-svg |

Les clés Supabase restent dans `.env`, jamais dans le dépôt. Avant tout commit, `seed-demo.sql` doit contenir `ton.email@exemple.com` et non une vraie adresse.

## Hors périmètre et évolutions

Ces idées ne font pas partie de l'app finale du TP ; elles pourront venir ensuite.

- Retour haptique sur les actions (`expo-haptics`).
- Photo de la galerie comme icône d'un service (`expo-image-picker`).
- Widget d'écran d'accueil avec le prochain prélèvement.
- Autres fréquences : hebdomadaire, trimestrielle, personnalisée.
- Plusieurs tags par abonnement, plusieurs devises.
- Date de reprise programmée pour une pause.
- Historique des paiements passés.
- Mode hors connexion : garder les données sur le téléphone, les modifier sans réseau et les synchroniser ensuite.
- Connexion avec Google ou Apple, réinitialisation du mot de passe, changement d'e-mail.
- Notifications push envoyées par un serveur.
- Ajout des prélèvements au calendrier du téléphone (`expo-calendar`) : reporté, les notifications suffisent pour l'instant.
