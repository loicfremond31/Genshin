# DPS Arena Ultimate — historique des modifications

## 0.4.0 — 2026-11-29

Corrections après le deuxième essai en jeu (0.3.1) :
- ❌ constaté : validation d'essai refusée, « nœuds dans un graphe (3151) > 3000 » et « mémoire serveur trop élevée ».
  L'éditeur compte environ 2,2 fois plus de nœuds que ceux stockés dans le fichier. Le graphe Arène est découpé en
  quatre graphes montés sur l'entité de niveau : **Arène** (1179 nœuds stockés), **Joueurs** (95), **Affichage** (220) et
  **HUD** (Ultimate seulement). Le build vérifie désormais le décompte estimé de l'éditeur (×2,3 ≤ 3000).
- Mémoire : en Lite, les 30 variables `hud_*` ne sont plus déclarées (33 variables joueur au lieu de 63).
- ❌ constaté : le « tableau des scores » (une créature) apparaissait mais **attaquait les joueurs** : retirer les
  compétences ne rend pas une créature passive. Remplacé par une **stèle fixe** (objet, sans IA) dotée d'une réserve de
  PV énorme, où s'affichent les chiffres de dégâts.

## 0.3.1 — 2026-11-29

Corrections après le premier essai en jeu (0.3.0) :
- ✅ constaté en jeu : le terminal Préréglages fait bien apparaître le mannequin (un Brutocollinus sans attaques).
  Le terminal, le graphe Arène, sa boucle et la création de préfabriqués fonctionnent.
- ❌ constaté : le tableau des scores n'apparaissait pas. Il est désormais créé pendant la boucle, quand la scène est
  prête, et non au chargement du niveau. Il y a jusqu'à 6 essais, en alternant faction joueur et faction par défaut
  (nouvelle variante de secours 0x40800081).
- Si le tableau reste absent, la séquence de résultats s'affiche au-dessus du premier monstre présent.
- Nouvelle option **Diagnostic** (table d'analyse, option 6) : état, temps, nombre de coups comptés et dégâts,
  affichés en chiffres de dégâts.

## 0.3.0 — 2026-11-29

- Intégration au **Paradisia Framework** : modules communs (`framework/`), niveau décrit par `level.ts`,
  fichier renommé **`01_DPS_Arena_Ultimate.gil`**, nom en jeu « DPS Arena Ultimate Lite » (artisan 2).
- **Édition selon le niveau d'artisan** (`paradisia.config.ts`, `artisanLevel = 2`) : au niveau 2, plus de
  HUD texte ni de plaques de nom, qui ne s'afficheraient pas (texte personnalisé : niveau 3). Ils sont réactivés
  automatiquement au niveau 3. Le tableau des scores, les objets repères et le guide restent dans les deux éditions.
- Guide imprimable déplacé dans `dist/dps-arena/GUIDE.md`.

## 0.2.5 — 2026-11-29

- **DPS visibles sans niveau d'artisan** : nouveau « Tableau des scores », un Brutocollinus allié (faction joueur),
  passif et immortel, à gauche de la zone de combat. Il affiche les DPS en **chiffres de dégâts** du jeu
  (nœud « 损失生命 » avec saut de chiffre, puis soin du même montant) : DPS de l'équipe chaque seconde pendant
  le test, puis en fin de test la séquence DPS équipe (critique) · J1 · J2 · J3 · J4 · dégâts totaux (critique).
  Rejouable depuis le terminal Résultats (nouvelle option 5).
- **Correction des factions des monstres** : les numéros de faction diffèrent d'une sauvegarde à l'autre (3 = ennemis
  dans les sauvegardes sources, 3 = « 物件阵营1 », une faction d'objets, dans la base classique). Les monstres
  importés gardent maintenant la faction par défaut de la créature, comme les créatures officielles.
- Guide : section « Lire les DPS sans texte ». Test : factions et tableau des scores.

## 0.2.4 — 2026-11-29

- **Utilisable sans niveau d'artisan** pour les choix : chaque terminal est un **objet intégré différent**
  (torche, emblèmes élémentaires de 6 couleurs, cloche, cible, boule de pierre, épouvantail, tambour, table, lanterne ;
  panneau indicateur pour l'accueil). Les options gardent un ordre fixe.
- **Guide imprimable** `dist/GUIDE.md`, généré depuis la configuration : objet, terminal et options numérotées.
- Test : objets distincts, présents dans le niveau, et guide complet.

## 0.2.3 — 2026-11-29

- **Plaques de nom en français** au-dessus des 16 terminaux (nom du terminal), des 3 stèles de zones et des
  2 points d'apparition, visibles à 15 m. Gabarit : plaque officielle du tutoriel 3.11 « 铭牌与气泡对话 »
  (`src/level/nameplates.ts`). Le décor ne reçoit plus par erreur la plaque du terminal d'accueil.
- Contrôles ajoutés : une plaque française par terminal, aucun texte chinois visible dans les onglets.
- Rappel (tutoriels officiels) : l'affichage de texte personnalisé (« 自定义文本外显 ») se débloque à un certain
  niveau d'artisan. Sans ce niveau, les textes (onglets, plaques, HUD) peuvent ne pas s'afficher.

## 0.2.2 — 2026-11-29

- **Correction : seul le Voyageur pouvait entrer.** La sauvegarde officielle de base (tutoriel « 1.7 Mode classique »)
  active la restriction « certains personnages disponibles » avec pour seule liste les deux Voyageurs
  (paramètres du niveau, section 11 #1 : #23 = 1, #24 = [10000005, 10000007]). Restriction retirée
  (`src/level/settings.ts`) : tous vos personnages sont autorisés. Nombre de personnages déployables inchangé (4 en solo, 2 à deux).
- Nouveau contrôle de build et nouveau test sur l'absence de restriction.

## 0.2.1 — 2026-11-29

- Correction de la validation d'essai : *« La quantité d'options d'une entité dépasse la limite »*. L'éditeur
  accepte 10 options d'onglets au plus par entité. « Boss et élites » (12) et « Autres monstres » (12)
  sont répartis sur deux terminaux chacun. « Nombre et apparition » (11) est séparé en « Nombre et apparition »
  et « Options des monstres ». 15 terminaux en arc de cercle de rayon 13.
- Nouveau contrôle de build et nouveau test : 10 onglets au plus par terminal, terminaux espacés d'au moins 1,5 m.

## 0.2.0 — 2026-11-29

- **1 à 4 joueurs** : DPS, parts, historique et composition pour J1 à J4 (HUD « DPS équipe »).
- **Choix des monstres en liste** (un onglet par monstre, apparition immédiate) :
  - 7 monstres à mesure complète (ajout du Brutocollinus bagarreur et de l'archer Pyro, convertis depuis des créatures officielles) ;
  - catalogue intégré de 24 créatures (12 boss/élites dont Maguu Kenki, Tyran qucusaure, Lawachurls, Gardien des ruines, et 12 autres monstres), mesuré par un nouveau graphe « Personnage » (expérimental).
- **Boss oui/non** : version boss des monstres à mesure complète (PV ×10, taille ×1,6). 42 préfabriqués.
- **Niveau** et **nombre** choisis directement dans une liste (9 niveaux, 1/2/3/5/10).
- Terminaux réorganisés en arc de cercle (12 terminaux). Comptage commun à `src/graphs/lib/damage.ts`, avec une seule source active à la fois (pas de double comptage).
- 24 contrôles de build, 14 tests.

## 0.1.0 — 2026-11-29

Première version générée.

- Base : sauvegarde officielle du tutoriel « 1.7 Mode classique » (miHoYo), renommée « DPS Arena Duo ».
- Codec protobuf sans perte (`src/lib/protowire.ts`), vérifié sur 52 fichiers officiels.
- Arène : 8 terminaux à onglets en français + terminal d'accueil, couronne de 16 piliers et torches,
  stèles de zones, repères d'apparition J1/J2.
- Joueurs : 56 variables personnelles (options, mesures, valeurs du HUD) sur le modèle Joueur et ses 9 instances.
- Niveau : 15 variables globales (état, commandes, configuration des ennemis, chrono).
- Ennemis : 15 préfabriqués (mannequin, Brutocollinus, Mitachurl au bouclier, Colosse des ruines,
  Grand slime Hydro × résistances 10 %/0 %/70 %), avec niveau, nombre, immortalité, régénération et réapparition.
- Graphes (genshin-ts, mode classique) : Terminaux (302 nœuds), Arène (1 169), Ennemi (171).
- Modes réaliste, rotation, illimité et personnalisé. Énergie infinie, PV, réanimation.
- Chrono synchronisé (10 s à illimité, compte à rebours de 3 s ou départ au premier coup), historique des 20 derniers tests, comparaison.
- HUD : 3 zones de texte (combat, mes mesures, configuration et comparaison), masquables.
- Pipeline `npm run build` avec 20 contrôles. 10 tests automatiques.
- Limites documentées : temps de recharge, endurance, changement d'équipe en cours de partie, comptage
  des réactions, ventilation par type d'attaque (voir COMPATIBILITY.md).
